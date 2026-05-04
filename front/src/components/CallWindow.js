import React, { useState, useEffect, useRef } from 'react';
import { apiCall } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/CallWindow.css';

const CallWindow = ({ chat, callData, onEndCall, onIncomingCall = null }) => {
  const [callStatus, setCallStatus] = useState(callData?.status || 'initiated');
  const [duration, setDuration] = useState(0);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const videoLocalRef = useRef(null);
  const videoRemoteRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const { user } = useAuth();
  const durationIntervalRef = useRef(null);

  const callType = callData?.call_type || 'audio';
  const isInitiator = callData?.initiator?.id === user?.id;

  useEffect(() => {
    if (callStatus === 'in_progress') {
      startDurationCounter();
    }
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [callStatus]);

  const startDurationCounter = () => {
    durationIntervalRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartCall = async () => {
    try {
      const constraints =
        callType === 'video'
          ? { video: true, audio: true }
          : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);

      if (videoLocalRef.current && callType === 'video') {
        videoLocalRef.current.srcObject = stream;
      }

      // Обновляем статус в БД
      await apiCall('PATCH', `/calls/${callData.id}/start_call/`, {});
      setCallStatus('in_progress');

      // Инициализируем WebRTC если нужно
      initializePeerConnection();
    } catch (error) {
      console.error('Failed to start call:', error);
      alert('Failed to access media devices');
    }
  };

  const handleAcceptCall = async () => {
    try {
      const constraints =
        callType === 'video'
          ? { video: true, audio: true }
          : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);

      if (videoLocalRef.current && callType === 'video') {
        videoLocalRef.current.srcObject = stream;
      }

      // Обновляем статус в БД
      await apiCall('PATCH', `/calls/${callData.id}/start_call/`, {});
      setCallStatus('in_progress');

      initializePeerConnection();
    } catch (error) {
      console.error('Failed to accept call:', error);
      alert('Failed to access media devices');
    }
  };

  const handleRejectCall = async () => {
    try {
      await apiCall('PATCH', `/calls/${callData.id}/reject_call/`, {});
      setCallStatus('rejected');
      setTimeout(() => {
        onEndCall();
      }, 500);
    } catch (error) {
      console.error('Failed to reject call:', error);
    }
  };

  const handleEndCall = async () => {
    try {
      // Остановить потоки
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (remoteStream) {
        remoteStream.getTracks().forEach((track) => track.stop());
      }

      // Закрыть peer connection
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }

      // Обновить статус в БД
      await apiCall('PATCH', `/calls/${callData.id}/end_call/`, {});
      setCallStatus('ended');

      setTimeout(() => {
        onEndCall();
      }, 500);
    } catch (error) {
      console.error('Failed to end call:', error);
      onEndCall();
    }
  };

  const initializePeerConnection = () => {
    const peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
    });

    if (localStream) {
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });
    }

    peerConnection.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
      if (videoRemoteRef.current) {
        videoRemoteRef.current.srcObject = event.streams[0];
      }
    };

    peerConnectionRef.current = peerConnection;
  };

  const getStatusText = () => {
    switch (callStatus) {
      case 'initiated':
        return isInitiator ? 'Calling...' : 'Incoming call...';
      case 'in_progress':
        return formatDuration(duration);
      case 'ended':
        return 'Call ended';
      case 'rejected':
        return 'Call rejected';
      case 'missed':
        return 'Missed call';
      default:
        return callStatus;
    }
  };

  return (
    <div className="call-window">
      <div className="call-header">
        <div className="call-info">
          <h3>{chat?.title || 'Video Call'}</h3>
          <p className={`call-status ${callStatus}`}>{getStatusText()}</p>
        </div>
      </div>

      <div className={`call-content ${callType}`}>
        {callType === 'video' ? (
          <>
            <video
              ref={videoRemoteRef}
              autoPlay
              playsInline
              className="video-remote"
            />
            <video
              ref={videoLocalRef}
              autoPlay
              playsInline
              muted
              className="video-local"
            />
          </>
        ) : (
          <div className="audio-call-placeholder">
            <div className="avatar-large">🎤</div>
            <p>{callType === 'video' ? '📹' : '☎️'}</p>
          </div>
        )}
      </div>

      <div className="call-actions">
        {callStatus === 'initiated' && !isInitiator && (
          <>
            <button
              className="btn-accept"
              onClick={handleAcceptCall}
              title="Accept call"
            >
              ✓ Accept
            </button>
            <button
              className="btn-reject"
              onClick={handleRejectCall}
              title="Reject call"
            >
              ✕ Reject
            </button>
          </>
        )}
        {callStatus === 'initiated' && isInitiator && (
          <button
            className="btn-start"
            onClick={handleStartCall}
            title="Start call"
          >
            📞 Start
          </button>
        )}
        {callStatus === 'in_progress' && (
          <button
            className="btn-end"
            onClick={handleEndCall}
            title="End call"
          >
            📞 End Call
          </button>
        )}
      </div>
    </div>
  );
};

export default CallWindow;
