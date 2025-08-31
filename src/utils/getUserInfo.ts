import axios from 'axios';
import platform from 'platform';

export const getUserInfo = async (reqIp: string, reqAgent: string) => {
  const userIp = reqIp.includes(':') ? reqIp.slice(reqIp.lastIndexOf(':') + 1) : reqIp;
  const agentInfo = platform.parse(reqAgent);
  const userAgent = `${agentInfo.os?.family} ${agentInfo.os?.version}`;
  const { data } = await axios(`http://ip-api.com/json/${userIp}`);
  const userLocation = `${data.city}, ${data.country}`;

  return {
    userIp,
    userAgent,
    userLocation
  };
}
