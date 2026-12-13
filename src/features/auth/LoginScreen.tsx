import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';

type Props = {
  onContinue: (customerName: string, email: string) => void | Promise<void>;
};

export default function LoginScreen({ onContinue }: Props) {
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 720;
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [showNameError, setShowNameError] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  const handleContinue = async () => {
    const trimmedName = customerName.trim();
    if (!trimmedName) {
      setShowNameError(true);
      return;
    }

    setShowNameError(false);
    setIsContinuing(true);
    try {
      await onContinue(trimmedName, email.trim());
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isWideLayout && styles.wideContent,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.panel, isWideLayout && styles.widePanel]}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Text style={styles.brandIconText}>ER</Text>
            </View>
            <View>
              <Text style={styles.brandName}>Easy Ride</Text>
              <Text style={styles.brandTagline}>Your Ride. Your Way.</Text>
            </View>
          </View>

          <View style={styles.welcomeCopy}>
            <Text style={styles.eyebrow}>CUSTOMER ACCESS</Text>
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>
              Enter your details to continue your Easy Ride journey.
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Customer name</Text>
              <TextInput
                style={[
                  styles.input,
                  showNameError && styles.inputError,
                ]}
                value={customerName}
                onChangeText={value => {
                  setCustomerName(value);
                  if (showNameError && value.trim()) {
                    setShowNameError(false);
                  }
                }}
                placeholder="Enter your name"
                placeholderTextColor="#A8B3C2"
                autoCapitalize="words"
                autoCorrect={false}
                accessibilityLabel="Customer name"
              />
              {showNameError && (
                <Text style={styles.errorText}>
                  Please enter your customer name.
                </Text>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                Email <Text style={styles.optionalText}>(optional)</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#A8B3C2"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Optional email address"
              />
            </View>

            <TouchableOpacity
              style={[
                styles.continueButton,
                isContinuing && styles.continueButtonDisabled,
              ]}
              onPress={handleContinue}
              disabled={isContinuing}
              accessibilityRole="button"
              accessibilityLabel="Continue to dashboard"
            >
              <Text style={styles.continueButtonText}>
                {isContinuing ? 'Opening Easy Ride...' : 'Continue'}
              </Text>
              {!isContinuing && <Text style={styles.continueArrow}>→</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  wideContent: {
    alignItems: 'center',
  },
  panel: {
    width: '100%',
  },
  widePanel: {
    maxWidth: 480,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#10233F',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  brandIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  brandName: {
    color: '#10233F',
    fontSize: 21,
    fontWeight: '900',
  },
  brandTagline: {
    color: '#697A92',
    fontSize: 12,
    marginTop: 3,
  },
  welcomeCopy: {
    marginTop: 42,
    marginBottom: 24,
  },
  eyebrow: {
    color: '#246BFD',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  title: {
    color: '#10233F',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#697A92',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DFE6EF',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#10233F',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
  },
  optionalText: {
    color: '#697A92',
    fontSize: 12,
    fontWeight: '500',
  },
  input: {
    height: 52,
    backgroundColor: '#F4F7FB',
    borderWidth: 1,
    borderColor: '#DFE6EF',
    borderRadius: 12,
    paddingHorizontal: 14,
    color: '#10233F',
    fontSize: 15,
    fontWeight: '500',
  },
  inputError: {
    borderColor: '#B42318',
  },
  errorText: {
    color: '#B42318',
    fontSize: 11,
    marginTop: 7,
  },
  continueButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#246BFD',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  continueButtonDisabled: {
    opacity: 0.75,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  continueArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    marginLeft: 8,
  },
});
