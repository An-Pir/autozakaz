import Car from '../models/Car.js';

const seedCars = [
  { name: 'Hyundai Solaris', carClass: 'эконом', bodyType: 'седан', status: 'свободен' },
  { name: 'Kia Rio X', carClass: 'эконом', bodyType: 'хэтчбек', status: 'свободен' },
  { name: 'Volkswagen Jetta', carClass: 'комфорт', bodyType: 'седан', status: 'свободен' },
  { name: 'Hyundai Creta', carClass: 'комфорт', bodyType: 'кроссовер', status: 'свободен' },
  { name: 'Toyota Camry', carClass: 'бизнес', bodyType: 'седан', status: 'свободен' },
  { name: 'Hyundai Staria', carClass: 'бизнес', bodyType: 'минивэн', status: 'свободен' },
];

export const getCars = async (req, res) => {
  const count = await Car.countDocuments();
  if (count === 0) {
    await Car.insertMany(seedCars);
  }

  const filter = {};
  if (req.query.carClass) filter.carClass = req.query.carClass;
  if (req.query.bodyType) filter.bodyType = req.query.bodyType;

  const cars = await Car.find(filter).sort({ name: 1 });
  res.json(cars);
};