import React, { useState } from 'react';
import { View, StyleSheet, LayoutChangeEvent } from 'react-native';
import { VictoryPie, VictoryChart, VictoryTheme, VictoryTooltip } from 'victory-native';
import { colors } from '@theme';

interface PieData {
  x: string;
  y: number;
}

interface PieChartProps {
  data: PieData[];
  title?: string;
  height?: number;
  colors?: string[];
  showTooltip?: boolean;
}

const PieChart: React.FC<PieChartProps> = ({
  data,
  title,
  height = 300,
  colors: customColors,
  showTooltip = true,
}) => {
  const [containerWidth, setContainerWidth] = useState(360);
  const defaultColors = [
    colors.primary,
    colors.primaryLight,
    colors.chart.blue,
    colors.chart.green,
    colors.chart.red,
    colors.chart.purple,
  ];

  const chartColors = customColors || defaultColors;
  const showLabels = data.length <= 8;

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
      >
        <VictoryPie
          data={data}
          colorScale={chartColors}
          labelComponent={showTooltip ? <VictoryTooltip /> : undefined}
          labels={showLabels ? ({ datum }) => datum.x : () => ''}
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

export default PieChart;
