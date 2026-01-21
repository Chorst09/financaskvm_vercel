import { prisma } from '@/config/database';
import { Vehicle } from '@/types/api';

export class VehicleRepository {
  async findByUserId(userId: string): Promise<Vehicle[]> {
    return prisma.vehicle.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string, userId: string): Promise<Vehicle | null> {
    return prisma.vehicle.findFirst({
      where: { id, userId },
    });
  }

  async create(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    return prisma.vehicle.create({
      data,
    });
  }

  async update(id: string, userId: string, data: Partial<Vehicle>): Promise<Vehicle> {
    return prisma.vehicle.update({
      where: { id },
      data: {
        ...data,
        userId, // Ensure user ownership
      },
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    await prisma.vehicle.delete({
      where: { id },
    });
  }

  async exists(id: string, userId: string): Promise<boolean> {
    const count = await prisma.vehicle.count({
      where: { id, userId },
    });
    return count > 0;
  }
}