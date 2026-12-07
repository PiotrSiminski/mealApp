import { useState } from 'react'
import BottomNav from './components/BottomNav'
import { KitchenProvider } from './context/KitchenContext'
import Dishes from './screens/Dishes'
import More from './screens/More'
import Pantry from './screens/Pantry'
import Shopping from './screens/Shopping'
import Week from './screens/Week'

export default function App() {
  return (
    <KitchenProvider>
      <Shell />
    </KitchenProvider>
  )
}

function Shell() {
  const [screen, setScreen] = useState('week')

  return (
    <div className="app">
      {screen === 'week' ? <Week /> : null}
      {screen === 'dishes' ? <Dishes /> : null}
      {screen === 'shopping' ? <Shopping /> : null}
      {screen === 'pantry' ? <Pantry /> : null}
      {screen === 'more' ? <More /> : null}
      <BottomNav screen={screen} onChange={setScreen} />
    </div>
  )
}
