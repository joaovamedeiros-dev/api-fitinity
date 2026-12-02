const db = require('../config/database');

exports.createComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const postId = req.params.id;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'O comentário não pode ser vazio.' });
    }

    const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ error: 'Publicação não encontrada.' });
    }

    const [result] = await db.query(
      'INSERT INTO comments (user_id, post_id, content) VALUES (?, ?, ?)',
      [req.user.id, postId, content]
    );

    return res.status(201).json({
      message: 'Comentário enviado.',
      comment: { id: result.insertId, post_id: Number(postId), user_id: req.user.id, content }
    });
  } catch (err) {
    next(err);
  }
};

exports.listComments = async (req, res, next) => {
  try {
    const [comments] = await db.query(`
      SELECT c.id, c.content, c.created_at, c.updated_at, u.id AS author_id, u.name AS author_name, u.avatar_url
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `, [req.params.id]);

    return res.json(comments);
  } catch (err) {
    next(err);
  }
};

exports.updateComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const [comments] = await db.query('SELECT * FROM comments WHERE id = ?', [req.params.commentId]);

    if (comments.length === 0) {
      return res.status(404).json({ error: 'Comentário não encontrado.' });
    }
    if (comments[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Você só pode editar seus próprios comentários.' });
    }
    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'O texto não pode ficar vazio.' });
    }

    await db.query('UPDATE comments SET content = ? WHERE id = ?', [content, req.params.commentId]);
    return res.json({ message: 'Comentário atualizado.' });
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const [comments] = await db.query('SELECT * FROM comments WHERE id = ?', [req.params.commentId]);

    if (comments.length === 0) {
      return res.status(404).json({ error: 'Comentário não encontrado.' });
    }
    if (comments[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Você só pode excluir seus próprios comentários.' });
    }

    await db.query('DELETE FROM comments WHERE id = ?', [req.params.commentId]);
    return res.json({ message: 'Comentário excluído.' });
  } catch (err) {
    next(err);
  }
};