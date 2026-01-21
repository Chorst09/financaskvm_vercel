import { Request, Response, NextFunction } from 'express';
import { VehicleService } from '@/services/vehicleService';
import { AuthRequest } from '@/middleware/auth';
import { ApiResponse } from '@/types/api';

export class VehicleController {
  private vehicleService: VehicleService;

  constructor() {
    this.vehicleService = new VehicleService();
  }

  getVehicles = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const vehicles = await this.vehicleService.getVehiclesByUserId(userId);

      const response: ApiResponse = {
        data: vehicles,
        message: `${vehicles.length} veículos encontrados`,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  getVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const vehicle = await this.vehicleService.getVehicleById(id, userId);

      const response: ApiResponse = {
        data: vehicle,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  createVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const vehicleData = {
        ...req.body,
        userId,
      };

      const vehicle = await this.vehicleService.createVehicle(vehicleData);

      const response: ApiResponse = {
        data: vehicle,
        message: 'Veículo criado com sucesso',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const vehicle = await this.vehicleService.updateVehicle(id, userId, req.body);

      const response: ApiResponse = {
        data: vehicle,
        message: 'Veículo atualizado com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await this.vehicleService.deleteVehicle(id, userId);

      const response: ApiResponse = {
        message: 'Veículo excluído com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}