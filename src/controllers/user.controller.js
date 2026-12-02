const fs = require('fs');
const path = require('path');
const db = require('../config/database');

function removeFile(fileUrl) {
  if (!fileUrl) return;
  const fullPath = path.join(__dirname, '../../', fileUrl);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

exports.getMe = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, avatar_url, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }
    return res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name && !email) {
      return res.status(400).json({ error: 'Envie nome ou e-mail para atualizar.' });
    }

    if (email) {
      const [exists] = await db.query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, req.user.id]
      );
      if (exists.length > 0) {
        return res.status(409).json({ error: 'E-mail já cadastrado por outro usuário.' });
      }
    }

    const [current] = await db.query('SELECT name, email FROM users WHERE id = ?', [req.user.id]);
    const updatedName = name || current[0].name;
    const updatedEmail = email || current[0].email;

    await db.query(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [updatedName, updatedEmail, req.user.id]
    );

    return res.json({
      message: 'Perfil atualizado.',
      user: { id: req.user.id, name: updatedName, email: updatedEmail }
    });
  } catch (err) {
    next(err);
  }
};

exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada.' });
    }

    const [rows] = await db.query('SELECT avatar_url FROM users WHERE id = ?', [req.user.id]);
    removeFile(rows[0]?.avatar_url);

    const avatarUrl = `/uploads/${req.file.filename}`;
    await db.query('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, req.user.id]);

    return res.json({ message: 'Avatar atualizado.', avatar_url: avatarUrl });
  } catch (err) {
    next(err);
  }
};

exports.deleteAvatar = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT avatar_url FROM users WHERE id = ?', [req.user.id]);
    if (!rows[0]?.avatar_url) {
      return res.status(400).json({ error: 'Você não tem foto de perfil para remover.' });
    }

    removeFile(rows[0].avatar_url);
    await db.query('UPDATE users SET avatar_url = NULL WHERE id = ?', [req.user.id]);

    return res.json({ message: 'Avatar removido.' });
  } catch (err) {
    next(err);
  }
};