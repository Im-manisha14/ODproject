import React, {useState} from 'react';
import {View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Surface,
  HelperText,
} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {useAuth} from '../contexts/AuthContext';
import {theme, spacing} from '../utils/theme';

const StudentLoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const {login, isLoading} = useAuth();
  
  const [formData, setFormData] = useState({
    loginId: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({
    loginId: '',
    password: '',
  });

  const validateForm = (): boolean => {
    const newErrors = {
      loginId: '',
      password: '',
    };

    if (!formData.loginId.trim()) {
      newErrors.loginId = 'Email or Roll Number is required';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return !newErrors.loginId && !newErrors.password;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    const success = await login({
      type: 'student',
      identifier: formData.loginId,
      password: formData.password,
    });

    if (success) {
      // Navigation will be handled by AuthContext
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  return (
    <Surface style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.headerSection}>
              <Title style={styles.title}>Student Login</Title>
              <Paragraph style={styles.subtitle}>
                Access your OD requests and manage submissions
              </Paragraph>
            </View>

            {/* Login Form */}
            <Card style={styles.card}>
              <Card.Content>
                {/* Email/Roll Number Input */}
                <TextInput
                  label="Email or Roll Number"
                  value={formData.loginId}
                  onChangeText={(value) => handleInputChange('loginId', value)}
                  mode="outlined"
                  style={styles.input}
                  error={!!errors.loginId}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  left={<TextInput.Icon icon="account" />}
                />
                <HelperText type="error" visible={!!errors.loginId}>
                  {errors.loginId}
                </HelperText>

                {/* Password Input */}
                <TextInput
                  label="Password"
                  value={formData.password}
                  onChangeText={(value) => handleInputChange('password', value)}
                  mode="outlined"
                  style={styles.input}
                  error={!!errors.password}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                  left={<TextInput.Icon icon="lock" />}
                />
                <HelperText type="error" visible={!!errors.password}>
                  {errors.password}
                </HelperText>

                {/* Login Button */}
                <Button
                  mode="contained"
                  onPress={handleLogin}
                  style={styles.loginButton}
                  contentStyle={styles.buttonContent}
                  loading={isLoading}
                  disabled={isLoading}>
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>

                {/* Help Text */}
                <View style={styles.helpSection}>
                  <Paragraph style={styles.helpText}>
                    Use your college email or roll number to sign in
                  </Paragraph>
                </View>
              </Card.Content>
            </Card>

            {/* Register Link */}
            <View style={styles.registerSection}>
              <Paragraph style={styles.registerText}>
                Don't have an account?
              </Paragraph>
              <Button
                mode="text"
                onPress={() => navigation.navigate('StudentRegister' as never)}
                style={styles.registerButton}
                labelStyle={styles.registerLink}>
                Register Here
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 24,
  },
  card: {
    elevation: 4,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
  },
  input: {
    marginBottom: spacing.xs,
  },
  loginButton: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: spacing.sm,
  },
  helpSection: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  helpText: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
  registerSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    flexWrap: 'wrap',
  },
  registerText: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
  },
  registerButton: {
    marginLeft: spacing.xs,
  },
  registerLink: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});

export default StudentLoginScreen;