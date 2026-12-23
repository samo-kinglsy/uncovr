import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps, type PropsWithChildren } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { checked } from '@/lib/pilot/catalog';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const gold = '#E9C461';
export function Button({
  title,
  icon,
  action,
  active = false,
  primary = false,
}: {
  title: string;
  icon?: IconName;
  action: () => void;
  active?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={action}
      style={({ pressed }) => [s.button, active && s.active, primary && s.primary, pressed && s.dim]}
    >
      {icon && <Ionicons name={icon} size={18} color={active ? 'white' : '#73530E'} />}
      <Text style={[s.buttonLabel, active && s.white]}>{title}</Text>
    </Pressable>
  );
}
export function launch(url: string) {
  void Linking.openURL(url).catch(() => Alert.alert('Could not open link', url));
}
export function Page({
  children,
  back,
}: {
  children?: PropsWithChildren['children'];
  back?: () => void;
}) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={s.page}>
      <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={s.content}
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.bar}>
            {back ? (
              <Button title="Back" icon="chevron-back" action={back} />
            ) : (
              <Text style={s.brand}>
                UNC<Text style={{ color: '#BA902D' }}>O</Text>VR
              </Text>
            )}
            <Pressable
              style={s.tap}
              accessibilityRole="button"
              accessibilityLabel="About this pilot"
              onPress={() =>
                Alert.alert(
                  'UNCOVR · Mobile pilot',
                  'Test three Canadian cards using rules and issuer documents reviewed on ' +
                    checked +
                    '. These checks cover selected conditions only. Confirm current terms before a purchase or claim.\n\nNo bank connection. Your questions, ratings and bookmarks stay on this device unless you share your log. Use History to pause or clear recording. Do not enter private details or card numbers.'
                )
              }
            >
              <Ionicons name="information-circle-outline" color="#373739" size={25} />
            </Pressable>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.offWhite },
  fill: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingBottom: 54,
    gap: 14,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 54,
    gap: 10,
  },
  brand: { fontSize: 23, fontWeight: '800', letterSpacing: 3, color: '#131316' },
  heading: { fontSize: 30, fontWeight: '700', letterSpacing: -0.95, color: '#141416' },
  h2: { fontSize: 21, fontWeight: '700', letterSpacing: -0.45, color: '#141416', flexShrink: 1 },
  headline: { fontSize: 24, lineHeight: 29, letterSpacing: -0.6, fontWeight: '700', color: '#17171A' },
  title: { fontSize: 16, lineHeight: 21, fontWeight: '600', color: '#161619', flexShrink: 1 },
  text: { fontSize: 16, lineHeight: 23, color: '#424249' },
  meta: { fontSize: 14, lineHeight: 20, color: '#66666B' },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 0.8, color: '#78540D' },
  white: { color: '#FFFFFF' },
  dim: { opacity: 0.62 },
  tap: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  body: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  panel: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 17,
    gap: 14,
    borderWidth: 1,
    borderColor: '#E7E7EA',
  },
  list: {
    backgroundColor: 'white',
    borderRadius: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E7E7EA',
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15, minHeight: 58 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#D3D3D8' },
  button: {
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: 'white',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#DFDFE3',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  buttonLabel: { fontWeight: '600', color: '#202026', fontSize: 15, flexShrink: 1 },
  active: { backgroundColor: colors.secondaryBlack, borderColor: colors.secondaryBlack },
  primary: { backgroundColor: gold, borderColor: gold },
  hero: {
    backgroundColor: '#151518',
    borderRadius: 23,
    padding: 17,
    gap: 13,
    alignItems: 'center',
    overflow: 'hidden',
  },
  gold: { color: gold },
  sub: { fontSize: 15, color: '#DEDEE1', textAlign: 'center' },
  deck: { height: 132, width: 240, alignSelf: 'center', marginTop: -2, marginBottom: -6 },
  layer: {
    position: 'absolute',
    borderRadius: 9,
    shadowColor: 'black',
    shadowOpacity: 0.42,
    shadowRadius: 8,
    shadowOffset: { width: 2, height: 6 },
    elevation: 4,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 6,
    paddingLeft: 12,
    width: '100%',
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E4E7',
  },
  input: { fontSize: 16, color: '#151519', padding: 0, flex: 1, minHeight: 44 },
  number: {
    fontSize: 17,
    backgroundColor: '#FFF',
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#D8D8DE',
    color: '#111114',
  },
  tile: {
    backgroundColor: 'white',
    flexGrow: 1,
    flexBasis: '45%',
    borderWidth: 1,
    borderColor: '#E7E7EA',
    minHeight: 66,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
  },
  box: {
    width: 37,
    height: 37,
    backgroundColor: '#FAF3DF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { backgroundColor: '#F6F6F8', padding: 13, gap: 15, borderRadius: 15 },
  verdict: { padding: 13, gap: 5, borderRadius: 13, backgroundColor: '#FFF4D7' },
  warn: { backgroundColor: '#FCE9DF' },
  good: { backgroundColor: '#E0F3E9' },
  link: {
    color: '#73500C',
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 21,
    flexShrink: 1,
    textDecorationLine: 'underline',
  },
});
