import { ArrowUpOutlined } from '@ant-design/icons';
import { Card, Col, Row, Statistic, Spin, Table, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import SChart from '@/components/SChart';
import {
  queryPublicOpinionAnalysis,
  queryContentPeriodAnalysis,
  queryContentPublish,
} from './data';

/**
 * 数据分析卡片
 *
 * @param props 卡片属性
 * @returns 卡片元素
 */
const ChainItem: React.FC<{
  title: string;
  quota: string;
  chartType: 'line' | 'bar' | 'pie';
  cardStyle: React.CSSProperties;
}> = ({ title, quota, chartType, cardStyle }) => {
  const [loading, setLoading] = useState(true);
  const [renderData, setRenderData] = useState<{ count: number; growth: number }>({
    count: 0,
    growth: 0,
  });
  const [option, setOption] = useState<any>({});

  useEffect(() => {
    setLoading(true);
    queryPublicOpinionAnalysis({ quota })
      .then(res => {
        const data = res.data;
        setRenderData({ count: data.count, growth: data.growth });
        const chartData = data.chartData || [];
        if (chartType === 'bar') {
          setOption({
            grid: { left: 0, right: 0, top: 10, bottom: 0 },
            xAxis: { type: 'category', show: false },
            yAxis: { show: false },
            tooltip: { show: true, trigger: 'axis' },
            series: [
              {
                name: 'total',
                data: chartData.map((el: any, idx: number) => ({
                  value: el.y,
                  itemStyle: { color: idx % 2 ? '#2CAB40' : '#86DF6C' },
                })),
                type: 'bar',
                barWidth: 7,
                itemStyle: { borderRadius: 2 },
              },
            ],
          });
        } else if (chartType === 'line') {
          setOption({
            grid: { left: 0, right: 0, top: 10, bottom: 0 },
            xAxis: { type: 'category', show: false },
            yAxis: { show: false },
            tooltip: { show: true, trigger: 'axis' },
            series: [
              {
                name: '今年',
                data: chartData.slice(0, 12).map((el: any) => el.y),
                type: 'line',
                showSymbol: false,
                smooth: true,
                lineStyle: { color: '#165DFF', width: 3 },
              },
              {
                name: '去年',
                data: chartData.slice(12, 24).map((el: any) => el.y),
                type: 'line',
                showSymbol: false,
                smooth: true,
                lineStyle: { color: '#6AA1FF', width: 3, type: 'dashed' },
              },
            ],
          });
        } else {
          setOption({
            grid: { left: 0, right: 0, top: 0, bottom: 0 },
            legend: {
              show: true,
              top: 'center',
              right: '0',
              orient: 'vertical',
              icon: 'circle',
              itemWidth: 6,
              itemHeight: 6,
              textStyle: { color: '#4E5969' },
            },
            tooltip: { show: true },
            series: [
              {
                name: '总计',
                type: 'pie',
                radius: ['50%', '70%'],
                label: { show: false },
                data: chartData,
              },
            ],
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [quota, chartType]);

  return (
    <Spin spinning={loading}>
      <Card variant="borderless" style={{ ...cardStyle, borderRadius: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: 16 }}>
          <div style={{ width: 108 }}>
            <Statistic title={title} value={renderData.count} groupSeparator="," />
            <div style={{ marginTop: 8 }}>
              <Typography.Text type="secondary" style={{ fontSize: 12, paddingRight: 8 }}>
                较去年
              </Typography.Text>
              <Typography.Text type="danger">
                {renderData.growth}
                <ArrowUpOutlined />
              </Typography.Text>
            </div>
          </div>
          <div style={{ flex: 1, height: 90 }}>
            <SChart option={option} height={90} />
          </div>
        </div>
      </Card>
    </Spin>
  );
};

/**
 * 首页仪表盘
 *
 * @returns 首页元素
 */
const HomePage: React.FC = () => {
  const [periodLoading, setPeriodLoading] = useState(true);
  const [periodOption, setPeriodOption] = useState<any>({});
  const [publishLoading, setPublishLoading] = useState(true);
  const [publishOption, setPublishOption] = useState<any>({});

  // 分析卡片配置
  const chainItems: Array<{
    title: string;
    quota: string;
    chartType: 'line' | 'bar' | 'pie';
    background: string;
  }> = [
    {
      title: '访问总人次',
      quota: 'visitors',
      chartType: 'line',
      background: 'linear-gradient(180deg, #f2f9fe 0%, #e6f4fe 100%)',
    },
    {
      title: '内容发布量',
      quota: 'published',
      chartType: 'bar',
      background: 'linear-gradient(180deg, #F5FEF2 0%, #E6FEEE 100%)',
    },
    {
      title: '评论总量',
      quota: 'comment',
      chartType: 'line',
      background: 'linear-gradient(180deg, #f2f9fe 0%, #e6f4fe 100%)',
    },
    {
      title: '分享总量',
      quota: 'share',
      chartType: 'pie',
      background: 'linear-gradient(180deg, #F7F7FF 0%, #ECECFF 100%)',
    },
  ];

  useEffect(() => {
    // 加载内容时段分析
    setPeriodLoading(true);
    queryContentPeriodAnalysis()
      .then(res => {
        const chartData = res.data;
        const colors = ['#246EFF', '#00B2FF', '#81E2FF'];
        setPeriodOption({
          grid: { left: 40, right: 0, top: 20, bottom: 100 },
          legend: { bottom: 0, icon: 'circle', textStyle: { color: '#4E5969' } },
          xAxis: { type: 'category', data: chartData.xAxis, boundaryGap: false },
          yAxis: {
            type: 'value',
            axisLabel: { formatter: '{value}%' },
            splitLine: { lineStyle: { color: '#E5E6EB' } },
          },
          tooltip: { show: true, trigger: 'axis' },
          series: chartData.data.map((el: any, idx: number) => ({
            name: el.name,
            data: el.value,
            type: 'line',
            smooth: true,
            showSymbol: false,
            color: colors[idx],
          })),
        });
      })
      .catch(() => {})
      .finally(() => setPeriodLoading(false));

    // 加载内容发布比例
    setPublishLoading(true);
    queryContentPublish()
      .then(res => {
        const chartData = res.data;
        const colors = ['#246EFF', '#00B2FF', '#81E2FF'];
        setPublishOption({
          grid: { left: '4%', right: 0, top: 20, bottom: 60 },
          legend: { bottom: 0, icon: 'circle', textStyle: { color: '#4E5969' } },
          xAxis: { type: 'category', data: chartData[0].x },
          yAxis: { type: 'value', splitLine: { lineStyle: { color: '#E5E6EB' } } },
          tooltip: { show: true, trigger: 'axis' },
          series: chartData.map((el: any, idx: number) => ({
            name: el.name,
            data: el.y,
            stack: 'one',
            type: 'bar',
            barWidth: 16,
            color: colors[idx],
          })),
        });
      })
      .catch(() => {})
      .finally(() => setPublishLoading(false));
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <Card title="数据分析" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {chainItems.map(item => (
            <Col key={item.quota} xs={12} sm={12} md={12} lg={12} xl={6} xxl={6}>
              <ChainItem
                title={item.title}
                quota={item.quota}
                chartType={item.chartType}
                cardStyle={{ background: item.background }}
              />
            </Col>
          ))}
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={24} md={24} lg={24} xl={16} xxl={16}>
          <Spin spinning={periodLoading}>
            <Card title="内容时段分析" style={{ borderRadius: 4 }}>
              <SChart option={periodOption} height={370} />
            </Card>
          </Spin>
        </Col>
        <Col xs={24} sm={24} md={24} lg={24} xl={8} xxl={8}>
          <Spin spinning={publishLoading}>
            <Card title="内容发布比例" style={{ borderRadius: 4 }}>
              <SChart option={publishOption} height={347} />
            </Card>
          </Spin>
        </Col>
      </Row>

      <Card title="热门榜单" style={{ borderRadius: 4 }}>
        <Table
          rowKey="ranking"
          pagination={false}
          columns={[
            { title: '排名', dataIndex: 'ranking' },
            { title: '名称', dataIndex: 'author' },
            { title: '内容量', dataIndex: 'contentCount', sorter: true },
            { title: '点击量', dataIndex: 'clickCount', sorter: true },
          ]}
          dataSource={[
            { ranking: 1, author: '放问气', contentCount: '5145', clickCount: '8595' },
            { ranking: 2, author: '来观住', contentCount: '8043', clickCount: '2676' },
            { ranking: 3, author: '可完单', contentCount: '9176', clickCount: '5645' },
            { ranking: 4, author: '数电包', contentCount: '8830', clickCount: '8187' },
            { ranking: 5, author: '列明老', contentCount: '1683', clickCount: '2779' },
            { ranking: 6, author: '强当圆', contentCount: '6765', clickCount: '4234' },
            { ranking: 7, author: '得色基', contentCount: '5004', clickCount: '6017' },
          ]}
        />
      </Card>
    </div>
  );
};

export default HomePage;
