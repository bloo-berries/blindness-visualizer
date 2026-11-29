import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button
} from '@mui/material';
import { SwapHoriz } from '@mui/icons-material';
import Visualizer from './Visualizer';
import { ControlPanel } from './ControlPanel';
import InputSelector from './InputSelector';
import NavigationBar from './NavigationBar';
import Footer from './Footer';
import PageMeta from './PageMeta';
import PresetManager, { decodePreset } from './PresetManager';
import GuidedTour from './GuidedTour';

import { VisualEffect, InputSource } from '../types/visualEffects';
import { createDefaultEffects } from '../data/visualEffects';

const VisionSimulator: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();

  // Derive active step from URL search params
  const activeStep = searchParams.get('step') === 'conditions' ? 1 : 0;
  const setActiveStep = useCallback((step: number) => {
    setSearchParams(prev => {
      if (step === 1) {
        prev.set('step', 'conditions');
      } else {
        prev.delete('step');
      }
      return prev;
    });
  }, [setSearchParams]);
  const [inputSource, setInputSource] = useState<InputSource>({
    type: 'youtube',
  });
  const [preconfiguredPerson, setPreconfiguredPerson] = useState<{
    name: string;
    condition: string;
    conditions: string[];
  } | null>(null);
  const [effects, setEffects] = useState<VisualEffect[]>(createDefaultEffects());
  const [diplopiaSeparation, setDiplopiaSeparation] = useState(1.0);
  const [diplopiaDirection, setDiplopiaDirection] = useState(0.0);
  const [showComparison, setShowComparison] = useState(false);

  // Undo history stack (Fix #19)
  const historyRef = useRef<VisualEffect[][]>([]);
  const MAX_HISTORY = 20;

  const pushHistory = useCallback((currentEffects: VisualEffect[]) => {
    historyRef.current = [...historyRef.current.slice(-(MAX_HISTORY - 1)), currentEffects];
  }, []);

  const handleUndo = useCallback(() => {
    if (historyRef.current.length === 0) return;
    const previousState = historyRef.current.pop()!;
    setEffects(previousState);
  }, []);

  // Handle URL preset loading
  const hasLoadedPreset = useRef(false);
  useEffect(() => {
    if (hasLoadedPreset.current) return;
    const presetParam = searchParams.get('preset');
    if (presetParam) {
      hasLoadedPreset.current = true;
      const conditions = decodePreset(presetParam);
      if (conditions) {
        setEffects(prevEffects =>
          prevEffects.map(effect => {
            const match = conditions.find(c => c.id === effect.id);
            return match
              ? { ...effect, enabled: true, intensity: match.intensity }
              : { ...effect, enabled: false };
          })
        );
        setActiveStep(1);
      }
    }
  }, [searchParams, setActiveStep]);

  // Handle pre-configured conditions from famous people page
  useEffect(() => {
    if (location.state?.preconfiguredConditions) {
      const { preconfiguredConditions, personName, personCondition } = location.state;

      setPreconfiguredPerson({
        name: personName,
        condition: personCondition,
        conditions: preconfiguredConditions
      });

      // Enable the pre-configured conditions with full intensity
      setEffects(prevEffects =>
        prevEffects.map(effect => {
          const isEnabled = preconfiguredConditions.includes(effect.id);
          return {
            ...effect,
            enabled: isEnabled,
            intensity: isEnabled ? 1.0 : effect.intensity
          };
        })
      );

      // Skip to the conditions step (now the final step)
      setActiveStep(1);
    }
  }, [location.state, setActiveStep]);

  const handleToggle = useCallback((id: string) => {
    const FULL_INTENSITY_IDS = [
      'protanopia', 'deuteranopia', 'tritanopia', 'protanomaly', 'deuteranomaly', 'tritanomaly', 'monochromacy', 'monochromatic',
      'hemianopiaLeft', 'hemianopiaRight', 'quadrantanopiaRight', 'quadrantanopiaInferiorLeft', 'quadrantanopiaInferiorRight', 'quadrantanopiaSuperiorLeft', 'quadrantanopiaSuperiorRight', 'blindnessLeftEye', 'blindnessRightEye', 'bitemporalHemianopia', 'scotoma', 'tunnelVision'
    ];
    setEffects(prevEffects => {
      pushHistory(prevEffects);
      return prevEffects.map(effect => {
        if (effect.id === id) {
          const defaultIntensity = FULL_INTENSITY_IDS.includes(id) ? 1.0 : 0.75;
          return {
            ...effect,
            enabled: !effect.enabled,
            intensity: !effect.enabled ? defaultIntensity : effect.intensity
          };
        }
        return effect;
      });
    });
  }, [pushHistory]);

  const handleDeselectAll = useCallback(() => {
    setEffects(prevEffects => {
      pushHistory(prevEffects);
      return prevEffects.map(effect => ({ ...effect, enabled: false }));
    });
  }, [pushHistory]);

  const handleLoadPreset = useCallback((conditions: { id: string; intensity: number }[]) => {
    setEffects(prevEffects => {
      pushHistory(prevEffects);
      return prevEffects.map(effect => {
        const match = conditions.find(c => c.id === effect.id);
        return match
          ? { ...effect, enabled: true, intensity: match.intensity }
          : { ...effect, enabled: false };
      });
    });
  }, [pushHistory]);

  // Live update during drag — no history push to avoid flooding undo stack
  const handleIntensityChange = useCallback((id: string, intensity: number) => {
    setEffects(prevEffects =>
      prevEffects.map(effect =>
        effect.id === id ? { ...effect, intensity } : effect
      )
    );
  }, []);

  // Push history only when the slider is released (onChangeCommitted)
  const handleIntensityCommit = useCallback((id: string, intensity: number) => {
    setEffects(prevEffects => {
      pushHistory(prevEffects);
      return prevEffects.map(effect =>
        effect.id === id ? { ...effect, intensity } : effect
      );
    });
  }, [pushHistory]);

  const handleNext = () => {
    setActiveStep(1);
  };

  const handleBack = () => {
    if (preconfiguredPerson && activeStep === 1) {
      navigate('/famous-people');
    } else {
      setActiveStep(0);
    }
  };

  const handleSourceChange = useCallback((source: InputSource) => {

    // Prevent camera access - force to YouTube if someone tries to set webcam
    if (source.type === 'webcam') {
      setInputSource({ type: 'youtube' });
      return;
    }
    setInputSource(source);

    // Auto-advance to next step when Demo Video or Image is selected
    if (source.type === 'youtube' || source.type === 'image') {

      setTimeout(() => {
        setActiveStep(1);
      }, 300); // Small delay for better UX
    }
  }, [setActiveStep]);

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ p: 1, pb: 0 }}>
            <InputSelector
              currentSource={inputSource}
              onSourceChange={handleSourceChange}
            />
          </Box>
        );
      case 1:
        return (
          <Box sx={{ p: { xs: 0.5, md: 1.5 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
            {!isFamousPeopleMode && (
              <Box sx={{ mb: 1, display: 'flex', justifyContent: 'flex-start' }}>
                <Button
                  size="small"
                  startIcon={<SwapHoriz />}
                  onClick={() => setActiveStep(0)}
                  sx={{ textTransform: 'none', fontSize: '0.8rem' }}
                >
                  {t('simulator.changeSource', 'Change source')}
                </Button>
              </Box>
            )}
            <ControlPanel
              effects={effects}
              onToggle={handleToggle}
              onIntensityChange={handleIntensityChange}
              onIntensityCommit={handleIntensityCommit}
              onDeselectAll={handleDeselectAll}
              onUndo={handleUndo}
              canUndo={historyRef.current.length > 0}
              diplopiaSeparation={diplopiaSeparation}
              diplopiaDirection={diplopiaDirection}
              onDiplopiaSeparationChange={setDiplopiaSeparation}
              onDiplopiaDirectionChange={setDiplopiaDirection}
              inputSource={inputSource}
              visualizerSlot={
                <Box sx={{
                  '& .visualizer-container': { height: 'auto' },
                  '& .comparison-container': { minHeight: '300px' },
                  '& .visualizer-description': { display: 'none' }
                }}>
                  <Visualizer
                    effects={effects}
                    inputSource={inputSource}
                    diplopiaSeparation={diplopiaSeparation}
                    diplopiaDirection={diplopiaDirection}
                    personName={isFamousPeopleMode ? preconfiguredPerson?.name : undefined}
                    personCondition={isFamousPeopleMode ? preconfiguredPerson?.condition : undefined}
                    showComparison={showComparison}
                    onToggleComparison={() => setShowComparison(!showComparison)}
                    isFamousPeopleMode={isFamousPeopleMode}
                  />
                </Box>
              }
            />
            {!isFamousPeopleMode && (
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <PresetManager effects={effects} onLoadPreset={handleLoadPreset} />
              </Box>
            )}
            {!isFamousPeopleMode && <GuidedTour />}
          </Box>
        );
      default:
        return 'Unknown step';
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight' && activeStep < 1) {
      handleNext();
    } else if (event.key === 'ArrowLeft' && activeStep > 0) {
      handleBack();
    } else if (event.key === 'Home') {
      setActiveStep(0);
    } else if (event.key === 'End') {
      setActiveStep(1);
    }
  };

  const handleHomeClick = () => {
    navigate('/');
  };

  // Navigation is always visible, no need for scroll handler

  // Determine if we're in "Famous People" mode or "Regular Simulator" mode
  const isFamousPeopleMode = preconfiguredPerson !== null;

  return (
    <Box className="app-container" sx={{ pb: 0, minHeight: 'auto' }}>
      <PageMeta
        title="Live Vision Simulator"
        description="Simulate vision conditions in real-time on video or images. Experience color blindness, macular degeneration, glaucoma, and more through interactive visualization."
        path="/simulator"
      />
      <NavigationBar
        showHomeButton={true}
        onHomeClick={handleHomeClick}
      />
      
      {/* Screen Reader Announcements */}
      <Box
        component="div"
        aria-live="polite"
        aria-atomic="true"
        sx={{
          position: 'absolute',
          left: '-10000px',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      >
        {activeStep === 0 && t('simulator.screenReaderStep1')}
        {activeStep === 1 && t('simulator.screenReaderStep2')}
      </Box>
      <a 
        href="#main-content" 
        className="skip-to-content"
        aria-label="Skip to main content"
      >
        Skip to content
      </a>
      <Container
        maxWidth={false}
        disableGutters
        sx={{
          maxWidth: activeStep === 1
            ? { xs: '100%', sm: '100%', md: '1000px', lg: '1400px' }
            : { xs: '100%', sm: '100%', md: '1000px' },
          px: { xs: 0, md: 2 },
          pt: { xs: 7, md: 10 },
          pb: { xs: 0, md: 2 },
          transition: 'max-width 0.3s ease',
          minHeight: 'calc(100dvh - 64px)',
          display: 'flex',
          flexDirection: 'column',
        }}
        component="main"
        role="main"
        aria-labelledby="simulator-heading"
        id="main-content"
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 0, md: 2 },
            pt: { xs: 1, md: 1.5 },
            pb: 1,
            borderRadius: { xs: 0, md: 3 },
            border: { xs: 'none', md: '1px solid #e2e8f0' },
            backgroundColor: 'background.paper',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <Typography
            variant="h5"
            component="h1"
            gutterBottom
            align="center"
            id="simulator-heading"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              mb: 1,
              mt: 0
            }}
          >
            {t('simulator.title')}
          </Typography>
          {preconfiguredPerson && (
            <Box
              sx={{
                mb: 2,
                p: 2,
                backgroundColor: 'primary.light',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'primary.main'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ color: 'white', fontWeight: 600 }}>
                {t('simulator.simulating', { name: preconfiguredPerson.name })}
              </Typography>
              <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
                {t('simulator.condition', { condition: preconfiguredPerson.condition })}
              </Typography>
            </Box>
          )}


          {getStepContent(activeStep)}

        </Paper>
      </Container>
      <Footer />
    </Box>
  );
};

export default VisionSimulator; 