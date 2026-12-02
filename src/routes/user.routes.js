const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const userController = require('../controllers/user.controller');

router.get('/me', auth, userController.getMe);
router.patch('/me', auth, userController.updateMe);
router.post('/me/avatar', auth, upload.single('avatar'), userController.uploadAvatar);
router.delete('/me/avatar', auth, userController.deleteAvatar);

module.exports = router;