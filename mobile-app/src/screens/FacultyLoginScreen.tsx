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
import {useAuth} from '../contexts/AuthContext';
import {theme, spacing} from '../utils/theme';

const FacultyLoginScreen: React.FC = () => {
  const {login, isLoading} = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  const validateForm = (): boolean => {
    const newErrors = {
      email: '',
      password: '',
    };

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    const success = await login({
      type: 'faculty',
      identifier: formData.email,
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
              <Title style={styles.title}>Faculty Login</Title>
              <Paragraph style={styles.subtitle}>
                Access faculty dashboard and manage OD requests
              </Paragraph>
            </View>

            {/* Login Form */}
            <Card style={styles.card}>
              <Card.Content>
                {/* Email Input */}
                <TextInput
                  label="Email Address"
                  value={formData.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  mode="outlined"
                  style={styles.input}
                  error={!!errors.email}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  left={<TextInput.Icon icon="email" />}
                />
                <HelperText type="error" visible={!!errors.email}>
                  {errors.email}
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
                    Use your institutional email and password to access the faculty portal
                  </Paragraph>
                </View>
              </Card.Content>
            </Card>

            {/* Role Info */}
            <Card style={styles.roleCard}>
              <Card.Content>
                <Title style={styles.roleTitle}>Access Levels</Title>
                <View style={styles.roleItem}>
                  <Paragraph style={styles.roleLabel}>• Faculty:</Paragraph>
                  <Paragraph style={styles.roleDescription}>
                    View and approve OD requests from your department
                  </Paragraph>
                </View>
                <View style={styles.roleItem}>
                  <Paragraph style={styles.roleLabel}>• HOD:</Paragraph>
                  <Paragraph style={styles.roleDescription}>
                    Department-wide OD management and oversight
                  </Paragraph>
                </View>
                <View style={styles.roleItem}>
                  <Paragraph style={styles.roleLabel}>• Admin:</Paragraph>
                  <Paragraph style={styles.roleDescription}>
                    System-wide access and user management
                  </Paragraph>
                </View>
              </Card.Content>
            </Card>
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
    color: theme.colors.secondary,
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
    marginBottom: spacing.lg,
  },
  input: {
    marginBottom: spacing.xs,
  },
  loginButton: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
    backgroundColor: theme.colors.secondary,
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
    lineHeight: 18,
  },
  roleCard: {
    elevation: 2,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceVariant,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.onSurface,
    marginBottom: spacing.sm,
  },
  roleItem: {
    marginBottom: spacing.sm,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
    marginBottom: spacing.xs,
  },
  roleDescription: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
    lineHeight: 16,
    marginLeft: spacing.md,
  },
});

export default FacultyLoginScreen;