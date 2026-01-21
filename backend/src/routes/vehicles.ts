import { Router } from 'express';
import { VehicleController } from '@/controllers/vehicleController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();
const vehicleController = new VehicleController();

// Validation schemas
const createVehicleSchema = z.object({
  name: z.string().min(2).max(50),
  brand: z.string().min(2).max(50),
  model: z.string().min(1).max(50),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(1).max(10),
  plate: z.string().max(10).optional(),
  color: z.string().max(30).optional(),
  purchaseOdometer: z.number().int().nonnegative().optional(),
  photoUrl: z.string().url().optional(),
  logoKey: z.string().optional(),
});

const updateVehicleSchema = createVehicleSchema.partial();

const vehicleParamsSchema = z.object({
  id: z.string().uuid(),
});

// Routes
router.get('/', authenticateToken, vehicleController.getVehicles);

router.get(
  '/:id',
  authenticateToken,
  validateParams(vehicleParamsSchema),
  vehicleController.getVehicle
);

router.post(
  '/',
  authenticateToken,
  validateBody(createVehicleSchema),
  vehicleController.createVehicle
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(vehicleParamsSchema),
  validateBody(updateVehicleSchema),
  vehicleController.updateVehicle
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(vehicleParamsSchema),
  vehicleController.deleteVehicle
);

export default router;