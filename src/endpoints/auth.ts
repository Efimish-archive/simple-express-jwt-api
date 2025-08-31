import { Router } from 'express';
import bcrypt from 'bcrypt';
import { getUserInfo } from '../utils/getUserInfo';
import type { MainService } from '../main';
import type { AuthRequst } from '../types';

const router = Router();

router.post('/register', async (req, res) => {
  const { tag, email, password } = req.body;
  if (!tag)
    return res.status(400).json({ message: 'Please specify tag!' });
  if (!email)
    return res.status(400).json({ message: 'Please specify email!' });
  if (!password)
    return res.status(400).json({ message: 'Please specify password!' });
  const reqIp = req.ip || req.socket.remoteAddress;
  if (!reqIp) return res.status(400).json({ message: 'IP address not specified' });
  const reqAgent = req.headers['user-agent'];
  if (!reqAgent) return res.status(400).json({ message: 'User agent not specified' });

  const service: MainService = req.app.get('service');
  try {
    let user = await service.userService.getUser(tag);
    if (user) return res.status(400).json({ message: 'User with this tag already exists!' });
    const hashedPassword = await bcrypt.hash(password, 10);
    await service.userService.addUser(tag, email, hashedPassword);
    user = await service.userService.getUser(tag);

    const { userIp, userAgent, userLocation } = await getUserInfo(reqIp, reqAgent);

    const tokens = await service.tokenService.generateTokens(user.id, userIp, userAgent, userLocation);

    res.status(200).json({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken
    });
  } catch (err) {
    // console.error(err.message);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

router.post('/login', async (req, res) => {
  const { tag, password } = req.body;
  if (!tag)
    return res.status(400).json({ message: 'Please specify tag!' });
  if (!password)
    return res.status(400).json({ message: 'Please specify password!' });
  const reqIp = req.ip || req.socket.remoteAddress;
  if (!reqIp) return res.status(400).json({ message: 'IP address not specified' });
  const reqAgent = req.headers['user-agent'];
  if (!reqAgent) return res.status(400).json({ message: 'User agent not specified' });

  const service: MainService = req.app.get('service');
  try {
    // console.log("IMPORTANT!!!!!!!!!!!!!!!!!!!!!!!!!!!!", req);
    const user = await service.userService.getUserWithPassword(tag);
    if (!user) return res.status(400).json({ message: 'Incorrect tag or password' });
    const hashedPassword = user.password;
    const isPasswordCorrect = await bcrypt.compare(password, hashedPassword);
    if (!isPasswordCorrect) return res.status(400).json({ message: 'Incorrect tag or password' });

    const { userIp, userAgent, userLocation } = await getUserInfo(reqIp, reqAgent);

    const tokens = await service.tokenService.generateTokens(user.id, userIp, userAgent, userLocation);

    res.status(200).json({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

router.post('/logout', async (req, res) => {
  const service: MainService = req.app.get('service');
  try {
    await service.tokenService.removeTokens((req as AuthRequst).auth.jti);
    return res.status(200).json({ message: 'success' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
})

router.post('/refreshToken', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken)
    return res.status(400).json({ message: 'Please specify refresh token!' });
  const reqIp = req.ip || req.socket.remoteAddress;
  if (!reqIp) return res.status(400).json({ message: 'IP address not specified' });
  const reqAgent = req.headers['user-agent'];
  if (!reqAgent) return res.status(400).json({ message: 'User agent not specified' });

  const service: MainService = req.app.get('service');
  try {
    const data = service.tokenService.verifyToken(refreshToken);
    await service.tokenService.removeTokens(data.jti);

    const { userIp, userAgent, userLocation } = await getUserInfo(reqIp, reqAgent);

    const tokens = await service.tokenService.generateTokens(data.userId, userIp, userAgent, userLocation);

    res.status(200).json({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
});

export default router;
