import path from 'node:path';
import { receiveZaloFile, acknowledgeZaloFile } from '../../fine-zalo-files/gateway-files.mjs';

const TYPES = /\.(docx?|pdf|png|jpe?g|webp|zip|txt|md)$/i;

/** javis-zalo v1.14.0 emits {attachment:{url,description,type},id,threadType:'dm'|'group'}. */
export function gatewayFile(message) {
  const file = message.attachment;
  if (!file || typeof file !== 'object') return null;
  const title = typeof file.description === 'string' ? file.description.trim() : typeof file.fileName === 'string' ? file.fileName.trim() : '';
  const name = title.replace(/[\\/:\x00-\x1f]/g, '_').slice(0, 180);
  if (name && (TYPES.test(name) || /file/i.test(file.type || message.type || ''))) return { fileName: name, url: file.url || file.href, ...(file.contentBase64 ? { contentBase64: file.contentBase64 } : {}) };
  if (/photo|image/i.test(file.type || message.type || '') && file.url) {
    let ext = 'jpg'; try { const found = new URL(file.url).pathname.match(/\.(png|jpe?g|webp)$/i); if (found) ext = found[1].toLowerCase(); } catch { /* downloader will reject */ }
    return { fileName: `anh-zalo.${ext}`, url: file.url };
  }
  return null;
}

export async function prepareGatewayMessage(connection, message, dataDir, onState, receiver = receiveZaloFile) {
  const base = { ...message, msgId: String(message.msgId || message.id || message.cliMsgId || ''), threadType: message.threadType === 'dm' ? 0 : message.threadType === 'group' ? 1 : message.threadType };
  const file = gatewayFile(message);
  if (!file) return { message: base, keys: [] };
  const result = await receiver({ owner: connection.owner, connectionId: connection.id, msgId: base.msgId, threadId: String(message.threadId || '') }, file, { stateDir: path.join(dataDir, 'file-journal'), onState });
  if (!result.attachment) return { message: null, keys: [] }; // already acknowledged, never replay the old file
  // Remove the signed CDN URL from publication; only processed file or safe error travels to FINE.
  delete base.attachment;
  base.attachments = [{ mimeType: 'application/octet-stream', ...result.attachment }];
  if (Buffer.byteLength(JSON.stringify(base)) > 14900000) base.attachments = [{ fileName: file.fileName, processingState: 'error', processingError: 'File và văn bản vượt giới hạn webhook 15 MB; hãy chia nhỏ file.' }];
  return { message: base, keys: result.key ? [result.key] : [] };
}

export async function acknowledgeGatewayFiles(dataDir, keys) {
  for (const key of keys) await acknowledgeZaloFile(path.join(dataDir, 'file-journal'), key);
}