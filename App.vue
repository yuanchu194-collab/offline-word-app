<script lang="ts">
import { useLearningStore } from '@/src/stores/learning'

export default {
  onLaunch() {
    useLearningStore().load()
  },
  onShow() {
    useLearningStore().refreshNow()
  }
}
</script>

<style lang="scss">
@import './uni.scss';

page {
  min-height: 100%;
  background: $app-bg;
  color: $text-primary;
  font-family: -apple-system, BlinkMacSystemFont, "HarmonyOS Sans", "MiSans", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 28rpx;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

view,
text,
button,
scroll-view {
  box-sizing: border-box;
}

button {
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  line-height: 1.4;
  padding: 0;
  touch-action: manipulation;
}

button::after {
  border: 0;
}

.page {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 32rpx 32rpx 56rpx;
  background: $app-gradient-bg;
  overflow-x: hidden;
}

.page-title {
  display: block;
  color: $text-primary;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.2;
}

.page-subtitle {
  display: block;
  margin-top: 10rpx;
  color: $text-secondary;
  font-size: 24rpx;
  line-height: 1.5;
}

.section {
  margin-top: 32rpx;
}

.card {
  border-radius: $radius-lg;
  background: $surface-color;
  box-shadow: $shadow-md;
  border: 1rpx solid rgba(229, 236, 231, 0.78);
}

.safe-bottom {
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
}

.page-shell {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background: $app-gradient-bg;
  overflow-x: hidden;
}

.phone-page {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: $app-gradient-bg;
  overflow-x: hidden;
}

.content-area {
  width: 100%;
}

.primary-btn,
.secondary-btn,
.danger-btn,
.menu-button,
.clear-button,
.action-btn {
  min-height: 96rpx;
  border-radius: $radius-pill;
  font-size: 30rpx;
  font-weight: 700;
}

.primary-btn {
  background: $primary-color;
  color: #FFFFFF;
  box-shadow: 0 12rpx 28rpx rgba(47, 158, 115, 0.18);
}

.secondary-btn {
  background: $surface-color;
  color: $text-primary;
  border: 1rpx solid $border-color;
}

.danger-btn {
  background: $danger-soft;
  color: $danger-color;
}

button:active,
.card:active {
  opacity: 0.92;
}
</style>
