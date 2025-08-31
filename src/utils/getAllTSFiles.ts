import fs from 'fs';
import path from 'path';

/**
 *
 * @param folderPath - path to folder where to search for files
 * @param recursive - search inside found folders?
 * @returns
 */
export const getAllTSFiles = (folderPath: string, recursive: boolean = false) => {
  const res: string[] = [];
  fs.readdirSync(folderPath).forEach((el) => {
    const elPath = path.join(folderPath, el);
    if (recursive && fs.lstatSync(elPath).isDirectory())
      res.push(...getAllTSFiles(elPath, recursive));
    else if (el.endsWith('.ts')) res.push(elPath);
  });
  return res;
};
