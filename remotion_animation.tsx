import {useCurrentFrame, interpolate, useVideoConfig, spring} from 'remotion';
import {AbsoluteFill, Sequence} from 'remotion';
import {ThreeCanvas, useVideoTexture} from '@remotion/three';
import * as THREE from 'three';

// Main demo animation component
export const UniversalKnowledgeDemo: React.FC<{
  title: string;
  problem: string;
  solution: string;
  dataSources: string[];
  metrics: {name: string; value: number}[];
}> = ({title, problem, solution, dataSources, metrics}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();

  // Animated title reveal
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Problem statement animation
  const problemScale = spring({
    frame: frame - 30,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
      mass: 0.5,
    },
  });

  // Data sources visualization
  const dataSourcesRotation = interpolate(frame, [60, 120], [0, Math.PI * 2]);

  // Solution reveal
  const solutionOpacity = interpolate(frame, [120, 150], [0, 1]);

  // Metrics animation
  const metricsProgress = interpolate(frame, [150, 200], [0, 1]);

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a', color: 'white'}}>
      {/* Title Sequence */}
      <Sequence from={0} durationInFrames={30}>
        <div style={{
          position: 'absolute',
          top: '40%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: 80,
          fontWeight: 'bold',
          opacity: titleOpacity,
          textAlign: 'center',
        }}>
          {title}
        </div>
      </Sequence>

      {/* Problem Statement */}
      <Sequence from={30} durationInFrames={60}>
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          right: '10%',
          transform: `scale(${problemScale})`,
        }}>
          <h2 style={{fontSize: 48, marginBottom: 20}}>Problem Statement</h2>
          <p style={{fontSize: 24, lineHeight: 1.5}}>{problem}</p>
        </div>
      </Sequence>

      {/* Data Sources Visualization */}
      <Sequence from={60} durationInFrames={60}>
        <ThreeCanvas
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
          orthographic
          camera={{zoom: 100, position: [0, 0, 100]}}
        >
          <mesh rotation={[0, dataSourcesRotation, 0]}>
            <sphereGeometry args={[30, 16, 16]} />
            <meshStandardMaterial 
              color="#3b82f6" 
              wireframe 
              opacity={0.8}
              transparent
            />
          </mesh>
          
          {/* Data source nodes */}
          {dataSources.map((source, index) => {
            const angle = (index / dataSources.length) * Math.PI * 2;
            const radius = 50;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            return (
              <mesh key={source} position={[x, y, 0]}>
                <boxGeometry args={[8, 8, 8]} />
                <meshStandardMaterial color="#10b981" />
              </mesh>
            );
          })}
        </ThreeCanvas>
        
        <div style={{
          position: 'absolute',
          bottom: '20%',
          left: '10%',
          right: '10%',
          textAlign: 'center',
        }}>
          <h3 style={{fontSize: 32}}>Data Sources Integrated</h3>
          <div style={{display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20}}>
            {dataSources.map(source => (
              <div key={source} style={{
                padding: '10px 20px',
                backgroundColor: '#1e293b',
                borderRadius: 8,
                fontSize: 16,
              }}>
                {source}
              </div>
            ))}
          </div>
        </div>
      </Sequence>

      {/* Solution Reveal */}
      <Sequence from={120} durationInFrames={60}>
        <div style={{
          position: 'absolute',
          top: '30%',
          left: '10%',
          right: '10%',
          opacity: solutionOpacity,
          textAlign: 'center',
        }}>
          <h2 style={{fontSize: 48, marginBottom: 20}}>AI-Generated Solution</h2>
          <p style={{
            fontSize: 24, 
            lineHeight: 1.5,
            backgroundColor: '#1e293b',
            padding: 30,
            borderRadius: 12,
          }}>
            {solution}
          </p>
        </div>
      </Sequence>

      {/* Metrics Visualization */}
      <Sequence from={150} durationInFrames={50}>
        <div style={{
          position: 'absolute',
          bottom: '10%',
          left: '10%',
          right: '10%',
        }}>
          <h3 style={{fontSize: 32, textAlign: 'center', marginBottom: 20}}>
            Performance Metrics
          </h3>
          <div style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'flex-end',
            height: 200,
          }}>
            {metrics.map((metric, index) => (
              <div key={metric.name} style={{textAlign: 'center'}}>
                <div style={{
                  width: 40,
                  height: metric.value * metricsProgress * 2,
                  backgroundColor: '#3b82f6',
                  borderRadius: '4px 4px 0 0',
                  margin: '0 auto 10px',
                }} />
                <div style={{fontSize: 14}}>{metric.name}</div>
                <div style={{fontSize: 18, fontWeight: 'bold'}}>
                  {Math.round(metric.value * metricsProgress * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

// Export for Remotion
export default UniversalKnowledgeDemo;
