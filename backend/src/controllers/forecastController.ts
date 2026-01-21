import { Request, Response, NextFunction } from 'express';
import { ForecastService } from '@/services/forecastService';
import { AuthRequest } from '@/middleware/auth';
import { ApiResponse } from '@/types/api';

export class ForecastController {
  private forecastService: ForecastService;

  constructor() {
    this.forecastService = new ForecastService();
  }

  getForecasts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const forecasts = await this.forecastService.getForecastsByUserId(userId);

      const response: ApiResponse = {
        data: forecasts,
        message: `${forecasts.length} previsões encontradas`,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  getForecast = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const forecast = await this.forecastService.getForecastById(id, userId);

      const response: ApiResponse = {
        data: forecast,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  createForecast = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const forecastData = {
        ...req.body,
        userId,
      };

      const forecast = await this.forecastService.createForecast(forecastData);

      const response: ApiResponse = {
        data: forecast,
        message: 'Previsão criada com sucesso',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateForecast = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const forecast = await this.forecastService.updateForecast(id, userId, req.body);

      const response: ApiResponse = {
        data: forecast,
        message: 'Previsão atualizada com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteForecast = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await this.forecastService.deleteForecast(id, userId);

      const response: ApiResponse = {
        message: 'Previsão excluída com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}