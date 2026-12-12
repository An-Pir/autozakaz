import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';

const extensions = ['jpg', 'jpeg', 'png', 'webp'];

function CarPreviewImage({ imageNum, carName }) {
  const [extIndex, setExtIndex] = useState(0);
  const [imgHidden, setImgHidden] = useState(false);

  if (imgHidden) {
    return (
      <div className="w-full sm:w-56 h-40 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400">
        Фото в public/cars
      </div>
    );
  }

  const imgSrc = `/cars/${imageNum}.${extensions[extIndex]}`;

  const handleImgError = () => {
    if (extIndex + 1 < extensions.length) {
      setExtIndex((prev) => prev + 1);
    } else {
      setImgHidden(true);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={carName}
      onError={handleImgError}
      className="w-full sm:w-56 h-40 object-contain rounded-md bg-white border border-gray-200 p-1"
    />
  );
}

export default function CreateOrderPage() {
  const [cars, setCars] = useState([]);
  const [carClass, setCarClass] = useState('');
  const [bodyType, setBodyType] = useState('');
  const [carId, setCarId] = useState('');
  const [startDateTime, setStartDateTime] = useState('');
  const [pickupMethod, setPickupMethod] = useState('самовывоз');
  const [paymentMethod, setPaymentMethod] = useState('при получении');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams();
    if (carClass) params.set('carClass', carClass);
    if (bodyType) params.set('bodyType', bodyType);

    api
      .get(`/api/cars?${params.toString()}`)
      .then((res) => {
        setError('');
        setCars(res.data);
        if (res.data.length > 0) {
          setCarId((prev) => (res.data.some((c) => c._id === prev) ? prev : res.data[0]._id));
        } else {
          setCarId('');
        }
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Не удалось загрузить список автомобилей'));
      });
  }, [carClass, bodyType]);

  const selectedCar = cars.find((c) => c._id === carId) || null;
  const imageNum = selectedCar?.image || '1';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!carId || !startDateTime.trim()) {
      setError('Выберите автомобиль и укажите дату и время начала аренды');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await api.post('/api/orders', {
        carId,
        startDateTime: startDateTime.trim(),
        pickupMethod,
        paymentMethod,
      });
      navigate('/orders');
    } catch (err) {
      setError(getErrorMessage(err, 'Ошибка при создании заявки'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-base font-semibold text-gray-900 mb-4">Формирование заявки</h1>

      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm space-y-4">
        {error && <p className="text-sm text-blue-600">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Класс автомобиля</label>
              <select
                value={carClass}
                onChange={(e) => setCarClass(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
              >
                <option value="">Все классы</option>
                <option value="эконом">эконом</option>
                <option value="комфорт">комфорт</option>
                <option value="бизнес">бизнес</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Тип кузова</label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
              >
                <option value="">Все типы кузова</option>
                <option value="седан">седан</option>
                <option value="хэтчбек">хэтчбек</option>
                <option value="кроссовер">кроссовер</option>
                <option value="минивэн">минивэн</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Автомобиль</label>
            <select
              value={carId}
              onChange={(e) => setCarId(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            >
              {cars.length === 0 && <option value="">Нет подходящих машин</option>}
              {cars.map((car) => (
                <option key={car._id} value={car._id}>
                  {car.name} ({car.carClass}, {car.bodyType} — {car.status})
                </option>
              ))}
            </select>
          </div>

          {selectedCar && (
            <div
              key={selectedCar._id}
              className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row items-center gap-4 animate-fade-in"
            >
              <CarPreviewImage
                imageNum={imageNum}
                carName={selectedCar.name}
              />
              <div className="text-sm text-gray-600 space-y-1">
                <p className="text-base font-medium text-gray-900">{selectedCar.name}</p>
                <p>Класс: {selectedCar.carClass}</p>
                <p>Кузов: {selectedCar.bodyType}</p>
                <p>Статус: {selectedCar.status}</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-600 mb-1">Дата и время начала аренды</label>
            <input
              type="text"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              placeholder="Например: 15.05.2027 10:00"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Способ получения</label>
              <select
                value={pickupMethod}
                onChange={(e) => setPickupMethod(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
              >
                <option value="самовывоз">самовывоз</option>
                <option value="доставка по адресу">доставка по адресу</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Способ оплаты</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
              >
                <option value="при получении">при получении</option>
                <option value="переводом по СБП">переводом по СБП</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !carId}
            className="inline-flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 hover:bg-gray-50 active:scale-[0.98] px-5 py-2 rounded-md text-sm font-medium transition disabled:opacity-50 cursor-pointer"
          >
            {submitting && (
              <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            )}
            <span>{submitting ? 'Отправка...' : 'Отправить'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}