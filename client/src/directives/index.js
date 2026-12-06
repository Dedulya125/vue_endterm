import { clickOutside } from './clickOutside'
import { focus } from './focus'

export default {
  install(app) {
    app.directive('click-outside', clickOutside)
    app.directive('focus', focus)
  },
}
