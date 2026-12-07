import { defineStore } from 'pinia'

export default defineStore('loadInfo', {
  state: () => ({
    spinning: false
  }),
  actions: {
    changeSpin(flag: boolean) {
      this.spinning = flag
    }
  }
})