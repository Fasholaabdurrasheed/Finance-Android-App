import React, { useMemo, useState } from 'react';
import { View, StyleSheet, LayoutChangeEvent } from 'react-native';
import {
  VictoryChart,
  VictoryBar,
  VictoryAxis,
  VictoryTheme,
  VictoryTooltip,
} from 'victory-native';
import { colors } from '@theme';

interface BarData {
  x: string | number;
  y: number;
  label?: string;
}

interface BarChartProps {
  data: BarData[];
  title?: string;
  height?: number;
  color?: string;
  barWidth?: number;
  showTooltip?: boolean;
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  height = 300,
  color = colors.primary,
  barWidth = 60,
  showTooltip = true,
}) => {
  const [containerWidth, setContainerWidth] = useState(360);
  const shouldRotateLabels = data.length > 6;
  const adaptiveBarWidth = data.length > 15 ? 12 : data.length > 8 ? 20 : barWidth;
  const tickValues = useMemo(
    () => (data.length > 10 ? data.filter((_, index) => index % 2 === 0).map((item) => item.x) : undefined),
    [data]
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0) {
      setContainerWidth(measuredWidth);
    }
  };

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <VictoryChart
        width={containerWidth}
        height={height}
        theme={VictoryTheme.material}
        domainPadding={{ x: 20, y: 8 }}
        padding={{ left: 60, right: 18, top: 20, bottom: shouldRotateLabels ? 85 : 60 }}
      >
        <VictoryAxis dependentAxis tickFormat={(tick) => Number(tick).toLocaleString()} />
        <VictoryAxis
          tickValues={tickValues}
          style={{
            tickLabels: {
              angle: shouldRotateLabels ? -35 : 0,
              fontSize: 10,
              padding: shouldRotateLabels ? 18 : 8,
            },
          }}
        />
        <VictoryBar
          data={data}
          style={{
            data: { fill: color },
          }}
          barWidth={adaptiveBarWidth}
          labelComponent={showTooltip ? <VictoryTooltip /> : undefined}
        />
      </VictoryChart>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
});

export default BarChart;
