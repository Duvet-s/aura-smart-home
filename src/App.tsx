import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppearancePanel } from './components/appearance/AppearancePanel';
import { DeviceDetailDrawer } from './components/devices/DeviceDetailDrawer';
import { BackgroundFX } from './components/layout/BackgroundFX';
import { MobileNav } from './components/layout/MobileNav';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { useSimulation } from './hooks/useSimulation';
import { EnergyPage } from './pages/EnergyPage';
import { OverviewPage } from './pages/OverviewPage';
import { RoomsPage } from './pages/RoomsPage';
import { ScenesPage } from './pages/ScenesPage';
import { SecurityPage } from './pages/SecurityPage';
import { useHomeStore } from './store/useHomeStore';

export default function App() {
  // 每 3 秒推进一次全屋与房间的模拟数据
  useSimulation();

  const page = useHomeStore((state) => state.page);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen">
        <BackgroundFX />

        {/* 桌面端左侧导航 */}
        <Sidebar />

        {/* 主列：窄屏顶部导航 + 状态栏 + 内容区 */}
        <div className="relative flex min-h-screen flex-col lg:pl-[268px]">
          <MobileNav />
          <TopBar />

          <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pt-4 pb-14 sm:px-6 lg:px-8 lg:pt-6 lg:pb-16">
            <AnimatePresence mode="wait">
              {page === 'overview' && <OverviewPage key="overview" />}
              {page === 'rooms' && <RoomsPage key="rooms" />}
              {page === 'scenes' && <ScenesPage key="scenes" />}
              {page === 'security' && <SecurityPage key="security" />}
              {page === 'energy' && <EnergyPage key="energy" />}
            </AnimatePresence>
          </main>
        </div>

        {/* 设备详情右侧抽屉（全局唯一，任意页面的设备卡片都能打开） */}
        <DeviceDetailDrawer />

        {/* 外观设置面板（背景 DIY：预设 / 自定义颜色 / 本地图片 / 模糊与暗化） */}
        <AppearancePanel />
      </div>
    </MotionConfig>
  );
}
