import { createBrowserRouter, RouterProvider } from 'react-router'
import { LobbyPage } from './pages/lobby-page'
import { RoomPage } from './pages/room/room-page'

const router = createBrowserRouter([
  { path: '/', element: <LobbyPage /> },
  { path: '/rooms/:roomId', element: <RoomPage /> },
])

export function App() {
  return <RouterProvider router={router} />
}
