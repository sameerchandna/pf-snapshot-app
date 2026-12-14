import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../ui/theme/useTheme';
import GlassBackdrop from './glass/GlassBackdrop';
import GlassCard from './glass/GlassCard';
import Button from './Button';

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Last-resort error boundary. Render errors anywhere below it show a calm recovery
 * screen instead of a white screen / crash. Sits inside ThemeProvider so the
 * fallback uses the Mono Glass theme (light and dark).
 */
export default class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('[AppErrorBoundary] Uncaught render error:', error, info.componentStack);
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error === null) return this.props.children;
    return (
      <FallbackGuard>
        <ErrorFallback onRetry={this.reset} />
      </FallbackGuard>
    );
  }
}

/**
 * If the themed fallback itself fails (e.g. theme unavailable), show an unstyled
 * message rather than nothing. Deliberately has no styling values of its own.
 */
class FallbackGuard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[AppErrorBoundary] Fallback screen failed:', error);
  }

  render() {
    if (this.state.failed) {
      return (
        <View style={styles.plain}>
          <Text>Something went wrong. Your saved data is safe. Please close and reopen the app.</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  const { theme } = useTheme();
  return (
    <GlassBackdrop>
      <SafeAreaView style={styles.fill}>
        <View
          style={[
            styles.center,
            { paddingHorizontal: theme.layout.screenPadding, gap: theme.layout.sectionGap },
          ]}
        >
          <GlassCard>
            <View style={{ gap: theme.spacing.base }}>
              <Text
                accessibilityRole="header"
                style={[theme.typography.title, { color: theme.colors.text.primary }]}
              >
                Something went wrong
              </Text>
              <Text style={[theme.typography.body, { color: theme.colors.text.secondary }]}>
                Your saved data is safe. Try again, and if the problem continues, close and reopen the app.
              </Text>
            </View>
          </GlassCard>
          <Button variant="primary" size="lg" onPress={onRetry}>
            Try again
          </Button>
        </View>
      </SafeAreaView>
    </GlassBackdrop>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  plain: { flex: 1, justifyContent: 'center' },
});
