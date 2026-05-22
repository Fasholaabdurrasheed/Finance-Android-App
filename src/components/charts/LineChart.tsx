import React, { useMemo, useState } from 'react';
import { View, StyleSheet, LayoutChangeEvent } from 'react-native';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryTheme, VictoryTooltip } from 'victory-native';
import { colors } from '@theme';

interface DataPoint {
  x: string | number;
  y: number;
}

interface LineChartProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  color?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
}

const LineChart: React.FC<LineChartProps> = ({
  data,
  title,
  height = 300,
  color = colors.primary,
  showGrid = true,
  showTooltip = true,
}) => {
  const [containerWidth, setContainerWidth] = useState(360);
  const shouldRotateLabels = data.length > 6;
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
        <VictoryLine
          data={data}
          style={{
            data: { stroke: color, strokeWidth: 2 },
          }}
          interpolation="natural"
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

export default LineChart;
