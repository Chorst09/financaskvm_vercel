#!/usr/bin/env python3

"""
Script para criar tabelas no Cloudflare D1
Lê o arquivo SQL e executa cada comando
"""

import os
import requests
import json
import sys

# Credenciais
ACCOUNT_ID = "9359b3ca25a0035c211a8cbf3f76b851"
DATABASE_ID = "1505c883-afa9-4c29-a00f-f9760e80b6ce"
API_TOKEN = "W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

API_URL = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/d1/database/{DATABASE_ID}/query"

HEADERS = {
    "Authorization": f"Bearer {API_TOKEN}",
    "Content-Type": "application/json",
}

def execute_query(sql):
    """Executar query no D1"""
    payload = {"sql": sql}
    response = requests.post(API_URL, headers=HEADERS, json=payload)
    return response.json()

def main():
    print("🚀 Criando tabelas no Cloudflare D1...")
    print()

    # Ler arquivo SQL
    try:
        with open("SCRIPTS/create-d1-schema.sql", "r") as f:
            content = f.read()
    except FileNotFoundError:
        print("❌ Arquivo SCRIPTS/create-d1-schema.sql não encontrado")
        sys.exit(1)

    # Dividir em comandos (separados por ;)
    commands = [cmd.strip() for cmd in content.split(";") if cmd.strip()]

    print(f"📝 Encontrados {len(commands)} comandos SQL")
    print()

    success_count = 0
    error_count = 0

    for i, cmd in enumerate(commands, 1):
        # Pular comentários
        if cmd.startswith("--"):
            continue

        # Mostrar progresso
        print(f"[{i}/{len(commands)}] Executando...", end=" ", flush=True)

        try:
            result = execute_query(cmd)

            if result.get("success"):
                print("✅")
                success_count += 1
            else:
                error_msg = result.get("errors", [{}])[0].get("message", "Erro desconhecido")
                print(f"❌ {error_msg}")
                error_count += 1
        except Exception as e:
            print(f"❌ {str(e)}")
            error_count += 1

    print()
    print("=" * 70)
    print(f"✅ Sucesso: {success_count}")
    print(f"❌ Erros: {error_count}")
    print("=" * 70)
    print()

    # Verificar tabelas criadas
    print("📋 Verificando tabelas criadas...")
    print()

    result = execute_query(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE '_cf_%' ORDER BY name;"
    )

    if result.get("success"):
        tables = result.get("result", [{}])[0].get("results", [])
        print(f"✅ {len(tables)} tabelas criadas:")
        print()

        for table in tables:
            table_name = table.get("name")
            # Contar registros
            count_result = execute_query(f"SELECT COUNT(*) as count FROM {table_name};")
            count = count_result.get("result", [{}])[0].get("results", [{}])[0].get("count", 0)
            print(f"  • {table_name:<40} {count} registros")
    else:
        print("❌ Erro ao verificar tabelas")

    print()
    print("✅ Processo concluído!")

if __name__ == "__main__":
    main()
