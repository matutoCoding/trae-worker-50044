import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import './app.scss';
import { AppProvider } from './store/AppContext';

function App(props) {
  useEffect(() => {
    console.log('[App] 攀冰安全规划系统启动');
  }, []);

  useDidShow(() => {
    console.log('[App] onShow');
  });

  useDidHide(() => {
    console.log('[App] onHide');
  });

  return <AppProvider>{props.children}</AppProvider>;
}

export default App;
