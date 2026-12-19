import { Server as SocketServer } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { isOriginAllowed } from '../utils/cors';

let io: SocketServer | null = null;

export function initLive(httpServer: any) {
  io = new SocketServer(httpServer, {
    cors: {
      origin: (origin, cb) => {
        if (isOriginAllowed(origin)) {
          cb(null, true);
        } else {
          cb(null, false);
        }
      },
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('No token provided'));
    try {
      const payload = verifyAccessToken(token as string);
      (socket as any).userId = payload.userId;
      (socket as any).userRole = payload.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Live] Client connected: ${socket.id}`);

    socket.on('join-admin', () => {
      const role = (socket as any).userRole;
      if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
        socket.join('admin-room');
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Live] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function emitNewOrder(order: any) {
  if (io) {
    io.to('admin-room').emit('new-order', {
      id: order.id,
      customer: order.customer,
      phone: order.phone,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    });
  }
}

export function emitStatsUpdate(stats: any) {
  if (io) {
    io.to('admin-room').emit('stats-update', stats);
  }
}

/**
 * Tell connected admin panels that a stored dataset (products, services,
 * settings, content, ...) changed so they can pull the fresh copy at once.
 */
export function emitDataChanged(key: string, action = 'update') {
  if (io) {
    io.to('admin-room').emit('data-changed', {
      key,
      action,
      at: new Date().toISOString(),
    });
  }
}

/**
 * Tell connected admin panels that an order was created, updated, deleted or
 * auto-cancelled. `id` is null for bulk operations such as clear-all.
 */
export function emitOrderUpdated(id: string | null, action = 'update') {
  if (io) {
    io.to('admin-room').emit('order-updated', {
      id,
      action,
      at: new Date().toISOString(),
    });
  }
}

export function emitActivity(activity: string) {
  if (io) {
    io.to('admin-room').emit('activity', {
      message: activity,
      timestamp: new Date().toISOString(),
    });
  }
}
