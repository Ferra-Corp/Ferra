"use client"

import { createContext, useCallback, useContext, useRef, useState } from "react"
import { io, Socket } from "socket.io-client"

type SocketContextValue = {
  socket: Socket | null
  connected: boolean
  connect: () => void
  disconnect: () => void
}

const SocketContext = createContext<SocketContextValue | null>(null)

async function fetchSocketToken(): Promise<string> {
  const response = await fetch("/api/auth/socket-token"),
    data = await response.json().catch(() => null)

  if (!response.ok || !data?.token)
    throw new Error(data?.error ?? "Not authenticated")

  return data.token as string
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const socketRef = useRef<Socket | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connected, setConnected] = useState(false)

  const connect = useCallback(() => {
    if (socketRef.current) return

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
      autoConnect: false,
      auth: async (callback) => {
        try {
          callback({ token: await fetchSocketToken() })
        } catch {
          callback({ token: null })
        }
      },
    })

    newSocket.on("connect", () => setConnected(true))
    newSocket.on("disconnect", () => setConnected(false))

    socketRef.current = newSocket
    setSocket(newSocket)
    newSocket.connect()
  }, [])

  const disconnect = useCallback(() => {
    socketRef.current?.disconnect()
    socketRef.current = null
    setSocket(null)
    setConnected(false)
  }, [])

  const value: SocketContextValue = {
    socket,
    connected,
    connect,
    disconnect,
  }

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  )
}

export function useSocket(): SocketContextValue {
  const context = useContext(SocketContext)

  if (!context)
    throw new Error("useSocket must be used within a SocketProvider")

  return context
}
