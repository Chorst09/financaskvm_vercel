import type { PrismaClient } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { centralPrisma } from "../prisma";
import { getFamilyContext } from "./context";
import { withTenantPrisma } from "./client";
import { familyWhere } from "./policy";
import { financialModels } from "./models";
import { executeScopedSql } from "./raw-query";

function scopedClient(client: any): any {
  return new Proxy(client, {
    get(target, model: string) {
      if (!(model in financialModels)) {
        // Never let tenant transactions silently fall back to central delegates.
        const value = target[model];
        return typeof value === "function" ? value.bind(target) : value;
      }
      return new Proxy(target[model], {
        get(delegate, operation: string) {
          return (args?: any) => delegate[operation](args?.where
            ? { ...args, where: familyWhere(args.where) } : args);
        },
      });
    },
  });
}

export const requestPrisma = new Proxy({} as PrismaClient, {
  get(_target, property: string) {
    if (["$queryRawUnsafe", "$executeRawUnsafe"].includes(property)) {
      return (sql: string, ...params: unknown[]) => executeScopedSql(sql, params, property === "$executeRawUnsafe");
    }
    if (["$queryRaw", "$executeRaw"].includes(property)) {
      return (sql: TemplateStringsArray | Prisma.Sql, ...params: unknown[]) => {
        const query = Array.isArray(sql) ? Prisma.sql(sql as TemplateStringsArray, ...params) : sql as Prisma.Sql;
        return executeScopedSql(query.text, query.values, property === "$executeRaw");
      };
    }
    if (property === "$transaction") {
      return async (action: any, options?: any) => {
        const context = await getFamilyContext();
        if (!context) return centralPrisma.$transaction(action, options);
        if (typeof action !== "function") throw new Error("Use transações interativas no tenant");
        return withTenantPrisma(context.schemaName, client =>
          client.$transaction(tx => action(scopedClient(tx)), options));
      };
    }
    if (!(property in financialModels)) {
      const value = (centralPrisma as any)[property];
      return typeof value === "function" ? value.bind(centralPrisma) : value;
    }
    return new Proxy({}, {
      get(_delegate, operation: string) {
        return async (args?: any) => {
          const context = await getFamilyContext();
          if (!context) return (centralPrisma as any)[property][operation](args);
          return withTenantPrisma(context.schemaName, async client =>
            scopedClient(client)[property][operation](args));
        };
      },
    });
  },
});
