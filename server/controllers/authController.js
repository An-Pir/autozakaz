import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (user) =>
  jwt.sign(
    { id: user._id, login: user.login, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

export const register = async (req, res) => {
  const { login, password, fullName, phone, email } = req.body;

  if (!login || !password || !fullName || !phone || !email) {
    res.status(400);
    throw new Error('Заполните все обязательные поля');
  }
  if (!/^[A-Za-z0-9]{6,}$/.test(login)) {
    res.status(400);
    throw new Error('Логин: латиница и цифры, не менее 6 символов');
  }
  if (password.length < 8) {
    res.status(400);
    throw new Error('Пароль должен быть не менее 8 символов');
  }
  if (!/^[А-Яа-яЁё\s]+$/.test(fullName)) {
    res.status(400);
    throw new Error('ФИО: только кириллица и пробелы');
  }
  if (!/^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone)) {
    res.status(400);
    throw new Error('Телефон должен быть в формате 8(XXX)XXX-XX-XX');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400);
    throw new Error('Некорректный адрес электронной почты');
  }

  const existing = await User.findOne({ login });
  if (existing) {
    res.status(400);
    throw new Error('Пользователь с таким логином уже существует');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    login,
    password: hashedPassword,
    fullName,
    phone,
    email,
    role: 'user',
  });

  const token = signToken(user);
  res.status(201).json({
    token,
    user: {
      id: user._id,
      login: user.login,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      role: user.role,
    },
  });
};

export const login = async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    res.status(400);
    throw new Error('Введите логин и пароль');
  }

  if (login === 'Auto2027' && password === 'Demo27') {
    const token = jwt.sign(
      { id: 'admin', login: 'Auto2027', role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({
      token,
      user: {
        id: 'admin',
        login: 'Auto2027',
        fullName: 'Администратор',
        role: 'admin',
      },
    });
  }

  const user = await User.findOne({ login });
  if (!user) {
    res.status(401);
    throw new Error('Неверный логин или пароль');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Неверный логин или пароль');
  }

  const token = signToken(user);
  res.json({
    token,
    user: {
      id: user._id,
      login: user.login,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      role: user.role,
    },
  });
};

export const getMe = async (req, res) => {
  if (req.user.role === 'admin') {
    return res.json({
      user: {
        id: 'admin',
        login: 'Auto2027',
        fullName: 'Администратор',
        role: 'admin',
      },
    });
  }

  const user = await User.findById(req.user.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('Пользователь не найден');
  }
  res.json({ user });
};