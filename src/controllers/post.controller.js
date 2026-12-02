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

exports.createPost = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      if (req.file) removeFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ error: 'Escreva algum texto para publicar.' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await db.query(
      'INSERT INTO posts (user_id, content, image_url) VALUES (?, ?, ?)',
      [req.user.id, content, imageUrl]
    );

    return res.status(201).json({
      message: 'Publicação criada.',
      post: { id: result.insertId, user_id: req.user.id, content, image_url: imageUrl }
    });
  } catch (err) {
    next(err);
  }
};

exports.listPosts = async (req, res, next) => {
  try {
    const [posts] = await db.query(`
      SELECT 
        p.id, p.content, p.image_url, p.created_at, p.updated_at,
        u.id AS author_id, u.name AS author_name, u.avatar_url AS author_avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);
    return res.json(posts);
  } catch (err) {
    next(err);
  }
};

exports.getPostById = async (req, res, next) => {
  try {
    const [posts] = await db.query(`
      SELECT 
        p.id, p.content, p.image_url, p.created_at, p.updated_at,
        u.id AS author_id, u.name AS author_name, u.avatar_url AS author_avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `, [req.params.id]);

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Publicação não encontrada.' });
    }
    return res.json(posts[0]);
  } catch (err) {
    next(err);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const { content } = req.body;
    const [posts] = await db.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Publicação não encontrada.' });
    }
    if (posts[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Você só pode editar suas próprias publicações.' });
    }
    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'O texto não pode ficar vazio.' });
    }

    await db.query('UPDATE posts SET content = ? WHERE id = ?', [content, req.params.id]);
    return res.json({ message: 'Publicação atualizada.' });
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const [posts] = await db.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Publicação não encontrada.' });
    }
    if (posts[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Você só pode excluir suas próprias publicações.' });
    }

    removeFile(posts[0].image_url);
    await db.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Publicação excluída.' });
  } catch (err) {
    next(err);
  }
};

exports.likePost = async (req, res, next) => {
  try {
    const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [req.params.id]);
    if (posts.length === 0) {
      return res.status(404).json({ error: 'Publicação não encontrada.' });
    }

    const [exists] = await db.query(
      'SELECT id FROM likes WHERE user_id = ? AND post_id = ?',
      [req.user.id, req.params.id]
    );
    if (exists.length > 0) {
      return res.status(409).json({ error: 'Você já curtiu esse post.' });
    }

    await db.query('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [req.user.id, req.params.id]);
    return res.status(201).json({ message: 'Post curtido.' });
  } catch (err) {
    next(err);
  }
};

exports.unlikePost = async (req, res, next) => {
  try {
    const [result] = await db.query(
      'DELETE FROM likes WHERE user_id = ? AND post_id = ?',
      [req.user.id, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Curtida não encontrada.' });
    }
    return res.json({ message: 'Curtida removida.' });
  } catch (err) {
    next(err);
  }
};