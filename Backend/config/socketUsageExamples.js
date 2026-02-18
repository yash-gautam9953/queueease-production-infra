/**
 * Socket.IO Usage Guide
 *
 * This file provides examples of how to use Socket.IO functions
 * in your controllers to emit real-time updates to clients.
 */

import {
  emitTokenUpdate,
  emitCustomerJoined,
  emitQueueReset,
} from "../config/socket.js";

// ============================================
// EXAMPLE 1: Update Current Token
// ============================================
// Use this when the current serving token changes

export const exampleUpdateToken = async (shopId, currentToken, totalTokens) => {
  // After updating the queue in your database...

  // Emit the update to all clients in the shop room
  emitTokenUpdate(shopId, {
    currentToken,
    totalTokens,
  });
};

// ============================================
// EXAMPLE 2: New Customer Joins Queue
// ============================================
// Use this when a new customer gets a token

export const exampleCustomerJoins = async (shopId, customerData) => {
  // After saving the customer to database...

  // Notify all clients in the shop room
  emitCustomerJoined(shopId, {
    tokenNumber: customerData.tokenNumber,
    name: customerData.name,
    status: customerData.status,
  });
};

// ============================================
// EXAMPLE 3: Reset Queue
// ============================================
// Use this when the shop owner resets the queue

export const exampleResetQueue = async (shopId) => {
  // After resetting the queue in database...

  // Notify all clients in the shop room
  emitQueueReset(shopId);
};

// ============================================
// USAGE IN CONTROLLER EXAMPLE
// ============================================
/*
import Queue from '../models/Queue.js';
import { emitTokenUpdate } from '../config/socket.js';

export const incrementCurrentToken = async (req, res) => {
  try {
    const { shopId } = req.params;
    
    // Find and update the queue
    const queue = await Queue.findOne({ shopId });
    
    if (!queue) {
      return res.status(404).json({ message: 'Queue not found' });
    }
    
    // Increment the current token
    queue.currentToken += 1;
    await queue.save();
    
    // Emit real-time update to all connected clients
    emitTokenUpdate(shopId, {
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
    });
    
    res.status(200).json({
      message: 'Token updated successfully',
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
*/

// ============================================
// CLIENT-SIDE CONNECTION EXAMPLE
// ============================================
/*
// Frontend (React/JavaScript)
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

// Join a shop room
socket.emit('join-shop', 'shop-id-123');

// Listen for token updates
socket.on('token-updated', (data) => {
  console.log('Token updated:', data);
  // Update your UI with data.currentToken and data.totalTokens
});

// Listen for new customers
socket.on('customer-joined', (data) => {
  console.log('New customer:', data.customer);
  // Update your customer list
});

// Listen for queue reset
socket.on('queue-reset', (data) => {
  console.log('Queue reset:', data);
  // Reset your UI
});

// Leave a shop room when component unmounts
socket.emit('leave-shop', 'shop-id-123');

// Clean up on unmount
socket.disconnect();
*/

export default {
  exampleUpdateToken,
  exampleCustomerJoins,
  exampleResetQueue,
};
