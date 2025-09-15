import React from 'react';
import {View, StyleSheet, Image, Dimensions} from 'react-native';
import {Button, Card, Title, Paragraph, Surface} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {theme, spacing} from '../utils/theme';

const {width, height} = Dimensions.get('window');

const LoginSelectionScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <Surface style={styles.container}>
      <View style={styles.content}>
        {/* Logo/Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <Title style={styles.appTitle}>OD Management System</Title>
            <Paragraph style={styles.appSubtitle}>
              Official Duty Request & Management
            </Paragraph>
          </View>
        </View>

        {/* Login Options */}
        <View style={styles.loginSection}>
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Choose Login Type</Title>
              
              {/* Student Login Button */}
              <Button
                mode="contained"
                style={[styles.loginButton, styles.studentButton]}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
                icon="account-school"
                onPress={() => navigation.navigate('StudentLogin' as never)}>
                Student Login
              </Button>

              {/* Faculty Login Button */}
              <Button
                mode="contained"
                style={[styles.loginButton, styles.facultyButton]}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
                icon="account-tie"
                onPress={() => navigation.navigate('FacultyLogin' as never)}>
                Faculty Login
              </Button>

              {/* Register Link */}
              <View style={styles.registerSection}>
                <Paragraph style={styles.registerText}>
                  New student? 
                </Paragraph>
                <Button
                  mode="text"
                  compact
                  onPress={() => navigation.navigate('StudentRegister' as never)}
                  labelStyle={styles.registerLink}>
                  Register Here
                </Button>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Paragraph style={styles.footerText}>
            Streamline your Official Duty requests with our secure digital platform
          </Paragraph>
        </View>
      </View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  headerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xxl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  appSubtitle: {
    fontSize: 16,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 24,
  },
  loginSection: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  card: {
    elevation: 4,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.onSurface,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  loginButton: {
    marginVertical: spacing.sm,
    borderRadius: 12,
  },
  studentButton: {
    backgroundColor: theme.colors.primary,
  },
  facultyButton: {
    backgroundColor: theme.colors.secondary,
  },
  buttonContent: {
    paddingVertical: spacing.sm,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
  registerLink: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  footer: {
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: spacing.md,
  },
});

export default LoginSelectionScreen;