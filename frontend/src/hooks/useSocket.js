import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../store/slices/authSlice';

let socketInstance = null;

export const useSocket = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (!socketInstance) {
      socketInstance = io('/', { withCredentials: true, transports: ['websocket', 'polling'] });
    }
    socketRef.current = socketInstance;

    return () => {};
  }, [isAuthenticated]);

  return socketRef.current;
};

export const useOrderTracking = (orderId, onUpdate) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket || !orderId) return;

    socket.emit('track:order', orderId);
    socket.on('order:status_update', (data) => {
      if (data.orderId === orderId) onUpdate?.(data);
    });

    return () => {
      socket.off('order:status_update');
    };
  }, [socket, orderId, onUpdate]);
};

export const useAdminOrders = (onNewOrder, onOrderUpdate) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    socket.on('order:new', onNewOrder);
    socket.on('order:updated', onOrderUpdate);
    return () => {
      socket.off('order:new');
      socket.off('order:updated');
    };
  }, [socket, onNewOrder, onOrderUpdate]);
};
