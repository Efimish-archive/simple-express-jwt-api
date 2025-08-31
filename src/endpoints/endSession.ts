import { Router } from 'express';
import type { MainService } from '../main';
import type { AuthRequst } from '../types';

const router = Router();

router.post('/', async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId)
    return res.status(400).json({ message: 'Please specify session id!' });
  const service: MainService = req.app.get('service');
  try {
    const userId = (req as AuthRequst).auth.userId;
    const sessions = await service.userService.getSessions(userId);
    const allowed = sessions.filter(s => s.session_id === sessionId).length > 0;
    if (!allowed)
      return res.status(400).json({ message: 'This is not your session!' });
    await service.tokenService.removeTokens(sessionId);
    return res.status(200).json({ message: 'success' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

router.post('/all', async (req, res) => {
  const service: MainService = req.app.get('service');
  try {
    const userId = (req as AuthRequst).auth.userId;
    const sessionId = (req as AuthRequst).auth.jti;
    const sessions = await service.userService.getSessions(userId);
    const sessionsToDelete = sessions.filter(s => s.session_id !== sessionId);
    for (const session of sessionsToDelete) {
      await service.tokenService.removeTokens(session.session_id);
    }
    return res.status(200).json({ message: 'success' })
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
})

export default router;
