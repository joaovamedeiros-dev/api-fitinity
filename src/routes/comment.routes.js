const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const commentController = require('../controllers/comment.controller');

router.patch('/:commentId', auth, commentController.updateComment);
router.delete('/:commentId', auth, commentController.deleteComment);

module.exports = router;