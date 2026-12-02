const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const postController = require('../controllers/post.controller');
const commentController = require('../controllers/comment.controller');

router.post('/', auth, upload.single('image'), postController.createPost);
router.get('/', auth, postController.listPosts);
router.get('/:id', auth, postController.getPostById);
router.patch('/:id', auth, postController.updatePost);
router.delete('/:id', auth, postController.deletePost);

router.post('/:id/likes', auth, postController.likePost);
router.delete('/:id/likes', auth, postController.unlikePost);

router.post('/:id/comments', auth, commentController.createComment);
router.get('/:id/comments', auth, commentController.listComments);

module.exports = router;