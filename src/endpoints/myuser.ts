import { Router } from 'express';
import type { MainService } from '../main';
import type { AuthRequst } from '../types';

const router = Router();

router.get('/', async (req, res) => {
  const service: MainService = req.app.get('service');
  try {
    // console.log((req as AuthRequst).auth);
    const userId = (req as AuthRequst).auth.userId;
    const sessionId = (req as AuthRequst).auth.jti;
    const tag = await service.userService.getTagById(userId);
    const user = await service.userService.getUser(tag);
    const sessions = await service.userService.getSessions(userId);
    return res.status(200).json({
      ...user,
      currentSession: sessionId,
      // avatar: user.avatar?.toString('base64')
      sessions
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

export default router;
