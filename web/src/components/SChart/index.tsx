import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface SChartProps {
  /** ECharts 配置项 */
  option: any;
  /** 容器高度 */
  height?: number | string;
  /** 容器宽度 */
  width?: number | string;
}

/**
 * 轻量 ECharts 封装组件：自动初始化、响应式 resize 与配置更新
 *
 * @param props 图表属性
 * @returns 图表容器元素
 */
const SChart: React.FC<SChartProps> = ({ option, height = 300, width = '100%' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  // 初始化图表与 resize 监听
  useEffect(() => {
    if (!containerRef.current) return;
    const chart = echarts.init(containerRef.current);
    chartRef.current = chart;
    const handleResize = () => chart.resize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  // 配置变化时更新图表
  useEffect(() => {
    if (chartRef.current && option) {
      chartRef.current.setOption(option, true);
    }
  }, [option]);

  return <div ref={containerRef} style={{ width, height }} />;
};

export default SChart;
