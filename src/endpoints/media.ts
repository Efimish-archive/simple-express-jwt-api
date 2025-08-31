import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
// import type { MainService } from '../main';
// import type { AuthRequst } from '../types';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, '/media');
  },
  filename: (req, file, cb) => {
    cb(null, uuidv4());
  }
})
const upload = multer({ storage });

router.post('/upload', async (req, res) => {
  // const service: MainService = req.app.get('service');
  upload.single('avatar')(req, res, err => {
    if (err) {
      return res.status(500).json({ message: 'error uploading files' });
    }
    return res.status(200).json({ message: 'image was uploaded' });
  });
  // try {
  //     // console.log((req as AuthRequst).auth);
  //     const userId = (req as AuthRequst).auth.userId;
  //     const tag = await service.userService.getTagById(userId);
  //     const user = await service.userService.getUser(tag);
  //     const sessions = await service.userService.getSessions(userId);
  //     return res.status(200).json({
  //         ...user,
  //         // avatar: user.avatar?.toString('base64')
  //         sessions
  //     });
  // } catch (err) {
  //     console.error(err);
  //     return res.status(500).json({ message: 'Something went wrong' });
  // }
});

export default router;
