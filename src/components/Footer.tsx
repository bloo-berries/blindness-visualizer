import React from 'react';
import { Box, Container, Typography, Link, Button, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Favorite, GitHub as GitHubIcon } from '@mui/icons-material';

const Footer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  // Hide footer entirely on the simulator page on mobile
  const isSimulator = location.pathname === '/simulator';

  return (
    <Box
      component="footer"
      sx={{
        py: { xs: 0.75, sm: 1 },
        bgcolor: 'var(--color-footer-bg)',
        // Static on mobile, fixed on desktop
        position: { xs: 'static', sm: 'fixed' },
        bottom: { sm: 0 },
        left: { sm: 0 },
        right: { sm: 0 },
        // Below MUI modals (1300) so dialogs aren't covered
        zIndex: 1200,
        borderTop: '1px solid var(--color-border)',
        pb: { xs: 'calc(env(safe-area-inset-bottom) + 6px)', sm: 'env(safe-area-inset-bottom)' },
        // Hide on simulator page for mobile
        display: isSimulator ? { xs: 'none', sm: 'block' } : 'block',
      }}
    >
      <Container maxWidth={false} sx={{ maxWidth: '1000px', px: { xs: 1.5, sm: 2 } }}>
        {/* Mobile Layout */}
        <Box 
          sx={{ 
            display: { xs: 'flex', sm: 'none' },
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: { xs: 0.5, sm: 1 },
            py: 0,
            width: '100%',
            flexWrap: 'wrap'
          }}
        >
          {/* Center - Support Button */}
          <Button
            variant="contained"
            href="https://linktr.ee/bloomedhealth"
            target="_blank"
            rel="noopener"
            startIcon={<Favorite sx={{ fontSize: '14px' }} />}
            sx={{
              backgroundColor: '#E53935',
              color: '#FFFFFF',
              fontWeight: 'bold',
              fontSize: { xs: '11px', sm: '14px' },
              padding: { xs: '4px 10px', sm: '6px 20px' },
              textTransform: 'none',
              minWidth: 'auto',
              flexShrink: 0,
              position: 'relative',
              zIndex: 1,
              '&:hover': {
                backgroundColor: '#C62828'
              }
            }}
          >
            {t('buttons.support')}
          </Button>
          
          {/* Right side - Resources, Feedback, Terms, Privacy */}
          <Box sx={{
            flexShrink: 0,
            display: 'flex',
            gap: 1.5
          }}>
            <Link
              href="/resources"
              onClick={(e) => {
                e.preventDefault();
                navigate('/resources');
              }}
              aria-label={t('nav.resources')}
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                whiteSpace: 'nowrap',
                minHeight: '24px',
                minWidth: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              {t('nav.resources')}
            </Link>
            <Link
              href="/feedback"
              onClick={(e) => {
                e.preventDefault();
                navigate('/feedback');
              }}
              aria-label={t('footer.feedback')}
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                whiteSpace: 'nowrap',
                minHeight: '24px',
                minWidth: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              {t('footer.feedback')}
            </Link>
            <Link
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigate('/terms');
              }}
              aria-label="Terms"
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                whiteSpace: 'nowrap',
                minHeight: '24px',
                minWidth: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate('/privacy');
              }}
              aria-label="Privacy"
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                whiteSpace: 'nowrap',
                minHeight: '24px',
                minWidth: '24px',
                display: 'inline-flex',
                alignItems: 'center',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              Privacy
            </Link>
          </Box>
        </Box>

        {/* Desktop Layout */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            position: 'relative'
          }}
        >
          {/* Left section - Copyright */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              fontWeight: 500,
              position: 'absolute',
              left: 0
            }}
          >
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </Typography>

          {/* Center section - Support & Donate */}
          <Button
            variant="contained"
            href="https://linktr.ee/bloomedhealth"
            target="_blank"
            rel="noopener"
            startIcon={<Favorite sx={{ fontSize: '18px' }} />}
            sx={{
              backgroundColor: '#E53935',
              color: '#FFFFFF',
              fontWeight: 'bold',
              fontSize: '14px',
              padding: '6px 20px',
              textTransform: 'none',
              position: 'relative',
              zIndex: 1,
              pointerEvents: 'auto',
              '&:hover': {
                backgroundColor: '#C62828'
              }
            }}
          >
            {t('buttons.supportDonate')}
          </Button>

          {/* Right section - Other links */}
          <Box
            component="nav"
            aria-label="Footer navigation"
            sx={{
              display: 'flex',
              gap: 3,
              alignItems: 'center',
              position: 'absolute',
              right: 0
            }}
          >
            <Link
              href="/resources"
              onClick={(e) => {
                e.preventDefault();
                navigate('/resources');
              }}
              aria-label={t('nav.resources')}
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              {t('nav.resources')}
            </Link>
            <Link
              href="/feedback"
              onClick={(e) => {
                e.preventDefault();
                navigate('/feedback');
              }}
              aria-label={t('footer.feedback')}
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              {t('footer.feedback')}
            </Link>
            <Link
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigate('/terms');
              }}
              aria-label="Terms"
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate('/privacy');
              }}
              aria-label="Privacy"
              sx={{
                color: 'var(--color-footer-text)',
                textDecoration: 'none',
                fontWeight: 500,
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                },
                '&:focus-visible': {
                  outline: '2px solid #1976d2',
                  outlineOffset: '2px',
                  borderRadius: '2px'
                }
              }}
            >
              Privacy
            </Link>
            <Tooltip title={t('nav.viewOnGithub')}>
              <IconButton
                component="a"
                href="https://github.com/bloo-berries/blindness-visualizer"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('nav.viewOnGithub')}
                size="small"
                sx={{
                  color: 'var(--color-footer-text)',
                  '&:hover': {
                    color: 'primary.main',
                    backgroundColor: 'transparent'
                  },
                  '&:focus-visible': {
                    outline: '2px solid #1976d2',
                    outlineOffset: '2px',
                    borderRadius: '4px'
                  }
                }}
              >
                <GitHubIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer; 