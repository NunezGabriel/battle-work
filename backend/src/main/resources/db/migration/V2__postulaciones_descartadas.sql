-- Descartada no es una fase: la postulacion conserva en "status" hasta donde llego.
ALTER TABLE applications ADD COLUMN discarded_on DATE;
