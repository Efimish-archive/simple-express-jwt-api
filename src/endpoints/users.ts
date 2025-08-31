import { Router } from 'express';
import type { MainService } from '../main';

const router = Router();

router.get('/', async (req, res) => {
  const service: MainService = req.app.get('service');
  try {
    const users = await service.userService.getUsers();
    return res.status(200).json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

router.get('/:tag', async (req, res) => {
  const { tag } = req.params;
  const service: MainService = req.app.get('service');
  try {
    const user = await service.userService.getUser(tag);
    return res.status(200).json({
      ...user,
      avatar: user.avatar?.toString('base64')
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

export default router;
