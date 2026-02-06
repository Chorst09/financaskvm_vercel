-- Script SQL para restaurar despesas de veículos
-- Execute este script no servidor KVM usando:
-- psql "postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres" -f restore-vehicle-expenses.sql

-- Restaurar despesas de veículos do backup
-- IDs starting with cml7cf6* are the missing entries from 2026-02-04

-- Insert or update vehicle expenses (skip duplicates)
INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf6n10001hzzbeehku177', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 100, 'fuel', '2025-04-28T03:00:00.000Z', 27815, 'additive_gasoline', 13.71, 7.293946024799416, NULL, 'Posto Ipiranga', NULL, '2026-02-04T01:22:46.237Z', '2026-02-04T01:22:46.237Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf6vk0003hzzbw9zgf883', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 143.8, 'fuel', '2025-05-03T03:00:00.000Z', 27924, 'additive_gasoline', 20, 7.19, NULL, 'Posto Petrobrás', NULL, '2026-02-04T01:22:46.544Z', '2026-02-04T01:22:46.544Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf6zr0005hzzbyq1dvtl1', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 279.69, 'fuel', '2025-05-08T03:00:00.000Z', 28188, 'additive_gasoline', 38.9, 7.189974293059127, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:46.695Z', '2026-02-04T01:22:46.695Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf73z0007hzzbolgs0otl', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 100, 'fuel', '2025-06-01T03:00:00.000Z', 28793, 'additive_gasoline', 13.9, 7.194244604316546, NULL, 'Posto Ipiranga', NULL, '2026-02-04T01:22:46.847Z', '2026-02-04T01:22:46.847Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7870009hzzbm2jobogb', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 305.79, 'fuel', '2025-06-06T03:00:00.000Z', 28953, 'additive_gasoline', 42.53, 7.189983541029862, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:46.999Z', '2026-02-04T01:22:46.999Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7ce000bhzzbbszd5pmy', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 398.79, 'fuel', '2025-07-03T03:00:00.000Z', 29622, 'additive_gasoline', 53.16, 7.501693002257337, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:47.150Z', '2026-02-04T01:22:47.150Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7gm000dhzzbf2khvaqi', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Revisão dos 30 mil km. Troca de óleo do motor, e filtros.', 1615, 'maintenance', '2025-07-23T03:00:00.000Z', 29985, NULL, 0, NULL, 'Revisão Periódica', NULL, '2026-02-04T01:22:47.302Z', '2026-02-04T01:22:47.302Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7ks000fhzzbk8ha6x6q', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 316.72, 'fuel', '2025-08-02T03:00:00.000Z', 30224, 'additive_gasoline', 45.3, 6.991611479028698, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:47.453Z', '2026-02-04T01:22:47.453Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7p1000hhzzby6sknx5q', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 150, 'fuel', '2025-08-23T03:00:00.000Z', 30783, 'additive_gasoline', 22, 6.818181818181818, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:47.606Z', '2026-02-04T01:22:47.606Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7ta000jhzzbeauxbzqs', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 279.13, 'fuel', '2025-09-03T03:00:00.000Z', 31063, 'additive_gasoline', 40.63, 6.870046763475264, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:47.758Z', '2026-02-04T01:22:47.758Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf7xi000lhzzbf9ubcmcj', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 141.8, 'fuel', '2025-09-26T03:00:00.000Z', 31637, 'additive_gasoline', 20, 7.090000000000001, NULL, 'Posto  Ipiranga', NULL, '2026-02-04T01:22:47.910Z', '2026-02-04T01:22:47.910Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf81p000nhzzb7a948x2u', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 276.29, 'fuel', '2025-10-04T03:00:00.000Z', 31837, 'additive_gasoline', 39.52, 6.991143724696356, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.061Z', '2026-02-04T01:22:48.061Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf85w000phzzb61tm383a', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 150, 'fuel', '2025-10-24T03:00:00.000Z', 32383, 'additive_gasoline', 22.09, 6.79040289723857, NULL, 'Posto Ipiranga', NULL, '2026-02-04T01:22:48.212Z', '2026-02-04T01:22:48.212Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf8a4000rhzzbz6i5r11c', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 100, 'fuel', '2025-11-05T03:00:00.000Z', 32666, 'additive_gasoline', 14.72, 6.793478260869565, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.364Z', '2026-02-04T01:22:48.364Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf8eb000thzzbgmfmlzbj', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 300.95, 'fuel', '2025-11-14T03:00:00.000Z', 32852, 'additive_gasoline', 45.63, 6.595441595441595, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.516Z', '2026-02-04T01:22:48.516Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf8ii000vhzzb38y5i9v5', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 348.42, 'fuel', '2025-12-03T03:00:00.000Z', 33418, 'premium_gasoline', 44.16, 7.889945652173914, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.666Z', '2026-02-04T01:22:48.666Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf8mp000xhzzb3nvim0iw', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 100, 'fuel', '2026-01-08T18:38:26.241Z', 34396, 'additive_gasoline', 13.9, 7.194244604316546, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.817Z', '2026-02-04T01:22:48.817Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO vehicle_expenses (
  id, "userId", "vehicleId", description, amount, type, date, odometer,
  "fuelType", quantity, "pricePerLiter", "maintenanceType", station,
  "familyId", "createdAt", "updatedAt"
)
VALUES
  ('cml7cf8qy000zhzzbik8kk08b', 'cml7bh5dm00009zkappdl1amc', 'cmkrcnnn90033o3ffthg10s6e', 'Abastecimento', 331.32, 'fuel', '2026-01-18T03:00:00.000Z', 34573, NULL, 46.08, 7.190104166666667, NULL, 'Posto Petrobras', NULL, '2026-02-04T01:22:48.970Z', '2026-02-04T01:22:48.970Z')
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  type = EXCLUDED.type,
  date = EXCLUDED.date,
  odometer = EXCLUDED.odometer,
  "fuelType" = EXCLUDED."fuelType",
  quantity = EXCLUDED.quantity,
  "pricePerLiter" = EXCLUDED."pricePerLiter",
  "maintenanceType" = EXCLUDED."maintenanceType",
  station = EXCLUDED.station,
  "updatedAt" = EXCLUDED."updatedAt";

-- Verify total
SELECT COUNT(*) as total_vehicle_expenses FROM vehicle_expenses;
