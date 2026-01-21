import { VehicleRepository } from '@/repositories/vehicleRepository';
import { Vehicle } from '@/types/api';
import { ApiError } from '@/middleware/errorHandler';

export class VehicleService {
  private vehicleRepository: VehicleRepository;

  constructor() {
    this.vehicleRepository = new VehicleRepository();
  }

  async getVehiclesByUserId(userId: string): Promise<Vehicle[]> {
    return this.vehicleRepository.findByUserId(userId);
  }

  async getVehicleById(id: string, userId: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findById(id, userId);
    
    if (!vehicle) {
      const error = new Error('Veículo não encontrado') as ApiError;
      error.statusCode = 404;
      throw error;
    }

    return vehicle;
  }

  async createVehicle(data: {
    userId: string;
    name: string;
    brand: string;
    model: string;
    year: number;
    licensePlate: string;
    plate?: string;
    color?: string;
    purchaseOdometer?: number;
    photoUrl?: string;
    logoKey?: string;
  }): Promise<Vehicle> {
    // Validate required fields
    if (!data.name || !data.brand || !data.model || !data.year || !data.licensePlate) {
      const error = new Error('Campos obrigatórios: name, brand, model, year, licensePlate') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    return this.vehicleRepository.create(data);
  }

  async updateVehicle(id: string, userId: string, data: Partial<Vehicle>): Promise<Vehicle> {
    // Check if vehicle exists and belongs to user
    await this.getVehicleById(id, userId);

    // Remove fields that shouldn't be updated
    const { id: _, userId: __, createdAt, updatedAt, ...updateData } = data;

    return this.vehicleRepository.update(id, userId, updateData);
  }

  async deleteVehicle(id: string, userId: string): Promise<void> {
    // Check if vehicle exists and belongs to user
    await this.getVehicleById(id, userId);

    await this.vehicleRepository.delete(id, userId);
  }
}