import Car from '../models/Car.js';

const seedCars = [
  { name: 'Kia Rio X', carClass: 'эконом', bodyType: 'хэтчбек', image: '1', status: 'свободен' },
  { name: 'Mercedes-Benz E-Class', carClass: 'бизнес', bodyType: 'седан', image: '2', status: 'свободен' },
  { name: 'Hyundai Santa Fe', carClass: 'бизнес', bodyType: 'кроссовер', image: '3', status: 'свободен' },
  { name: 'Mercedes-Benz GLE Coupe', carClass: 'бизнес', bodyType: 'кроссовер', image: '4', status: 'свободен' },
  { name: 'Geely Coolray', carClass: 'комфорт', bodyType: 'кроссовер', image: '5', status: 'свободен' },
  { name: 'Mercedes-Benz GLC', carClass: 'бизнес', bodyType: 'кроссовер', image: '6', status: 'свободен' },
  { name: 'Mazda CX-5', carClass: 'комфорт', bodyType: 'кроссовер', image: '7', status: 'свободен' },
  { name: 'Hyundai Creta', carClass: 'комфорт', bodyType: 'кроссовер', image: '8', status: 'свободен' },
  { name: 'Lexus LM', carClass: 'бизнес', bodyType: 'минивэн', image: '9', status: 'свободен' },
  { name: 'Volkswagen Taos', carClass: 'комфорт', bodyType: 'кроссовер', image: '10', status: 'свободен' },
  { name: 'Lada Granta', carClass: 'эконом', bodyType: 'хэтчбек', image: '11', status: 'свободен' },
  { name: 'Geely Monjaro', carClass: 'бизнес', bodyType: 'кроссовер', image: '12', status: 'свободен' },
  { name: 'Omoda C5', carClass: 'комфорт', bodyType: 'кроссовер', image: '13', status: 'свободен' },
  { name: 'Hyundai Solaris', carClass: 'эконом', bodyType: 'седан', image: '14', status: 'свободен' },
  { name: 'GAC M8', carClass: 'бизнес', bodyType: 'минивэн', image: '15', status: 'свободен' },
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

  const uniqueCars = [];
  const seenNames = new Set();
  for (const car of cars) {
    if (!seenNames.has(car.name)) {
      seenNames.add(car.name);
      uniqueCars.push(car);
    }
  }

  res.json(uniqueCars);
};