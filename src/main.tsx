import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/baloo-2/latin-500.css'
import '@fontsource/baloo-2/latin-700.css'
import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/baloo-2/vietnamese-500.css'
import '@fontsource/baloo-2/vietnamese-700.css'
import '@fontsource/baloo-2/vietnamese-800.css'
import './index.css'
import App from './App.tsx'
import { GameProvider } from './state/GameContext'

// Xin trình duyệt giữ dữ liệu lâu dài (tránh bị xóa khi thiếu dung lượng).
void navigator.storage?.persist?.().catch(() => {})

// Đăng ký service worker để chơi ngoại tuyến (bỏ qua êm nếu môi trường không cho phép).
// Khi có bản mới, service worker mới tiếp quản và trang tự tải lại một lần để hiện bản mới.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) {
      reloaded = true
      window.location.reload()
    }
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => reg.update())
      .catch(() => {})
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider>
      <App />
    </GameProvider>
  </StrictMode>,
)
