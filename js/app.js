;(function () {
  'use strict'

  const DEPARTAMENTOS = [
    'Administración', 'Informática', 'Docencia', 'Mantención', 'Finanzas'
  ]

  const COLORES_DEPTO = {
    'Administración': '#0B5FFF',
    'Informática': '#2E5AAC',
    'Docencia': '#ED1C24',
    'Mantención': '#FF8C00',
    'Finanzas': '#28A745'
  }

  const STORAGE_CONFIG = 'iv_config'
  const STORAGE_EMPLEADOS = 'iv_empleados'

  let lastFocusedElement = null

  let state = {
    config: { saldoInicial: 15 },
    empleados: [],
    selectedEmpId: null,
    filtroDepto: 'todos',
    chartYear: new Date().getFullYear(),
    chartDepto: 'todos',
    vacChart: null
  }

  function uuid () {
    return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  }

  function loadData () {
    try {
      const c = localStorage.getItem(STORAGE_CONFIG)
      if (c) state.config = JSON.parse(c)
    } catch (_) {}
    try {
      const e = localStorage.getItem(STORAGE_EMPLEADOS)
      if (e) state.empleados = JSON.parse(e)
    } catch (_) {}
  }

  function saveConfig () {
    localStorage.setItem(STORAGE_CONFIG, JSON.stringify(state.config))
  }

  function saveEmpleados () {
    localStorage.setItem(STORAGE_EMPLEADOS, JSON.stringify(state.empleados))
  }

  function seedData () {
    if (state.empleados.length > 0) return

    const saldo = state.config.saldoInicial
    const now = new Date()
    const y = now.getFullYear()
    const m = now.getMonth()

    const seedEmps = [
      { nombre: 'Benjamín Pérez', departamento: 'Informática' },
      { nombre: 'María González', departamento: 'Administración' },
      { nombre: 'Carlos López', departamento: 'Docencia' },
      { nombre: 'Ana Martínez', departamento: 'Informática' },
      { nombre: 'Pedro Silva', departamento: 'Mantención' },
      { nombre: 'Laura Torres', departamento: 'Finanzas' }
    ]

    state.empleados = seedEmps.map((e, i) => {
      const empId = uuid()
      const solicitudes = []
      const periodos = [
        { inicio: new Date(y, 0, 10), fin: new Date(y, 0, 18) },
        { inicio: new Date(y, 2, 5), fin: new Date(y, 2, 12) },
        { inicio: new Date(y, 5, 15), fin: new Date(y, 5, 25) },
        { inicio: new Date(y, 6, 8), fin: new Date(y, 6, 16) },
        { inicio: new Date(y, 8, 20), fin: new Date(y, 8, 28) },
        { inicio: new Date(y, 10, 1), fin: new Date(y, 10, 8) }
      ]

      const numSols = Math.min(i + 1, periodos.length - i % 2)
      for (let j = 0; j < numSols; j++) {
        const p = periodos[(i + j * 2) % periodos.length]
        const dias = calcDiasHabiles(p.inicio, p.fin)
        solicitudes.push({
          id: uuid(),
          inicio: toDateStr(p.inicio),
          termino: toDateStr(p.fin),
          dias,
          estado: 'aprobado'
        })
      }

      return { id: empId, nombre: e.nombre, departamento: e.departamento, saldoInicial: saldo, solicitudes }
    })

    saveEmpleados()
  }

  function toDateStr (d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  }

  function parseDate (str) {
    const [y, m, d] = str.split('-').map(Number)
    return new Date(y, m - 1, d)
  }

  function calcDiasHabiles (inicio, fin) {
    let count = 0
    const d = new Date(inicio)
    while (d <= fin) {
      const day = d.getDay()
      if (day !== 0 && day !== 6) count++
      d.setDate(d.getDate() + 1)
    }
    return count
  }

  function showError (inputId, errorId, msg) {
    const input = document.getElementById(inputId)
    const error = document.getElementById(errorId)
    if (input) input.classList.add('input-error')
    if (error) {
      error.textContent = msg
      error.classList.add('visible')
    }
  }

  function clearErrors (formId) {
    const form = document.getElementById(formId)
    if (!form) return
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'))
    form.querySelectorAll('.error-msg.visible').forEach(el => el.classList.remove('visible'))
  }

  function validarNombre (nombre, excludeId) {
    if (nombre.length < 5) return 'El nombre debe tener al menos 5 caracteres.'
    if (nombre.length > 80) return 'El nombre no puede exceder los 80 caracteres.'
    if (!/^[A-Za-záéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nombre)) return 'Solo se permiten letras, espacios, acentos y Ñ.'
    const dup = state.empleados.find(e => e.nombre.toLowerCase() === nombre.toLowerCase() && e.id !== excludeId)
    if (dup) return 'Ya existe un empleado con ese nombre.'
    return ''
  }

  function validarSaldo (val) {
    if (isNaN(val) || val < 1) return 'El saldo debe ser al menos 1 día.'
    if (val > 60) return 'El saldo no puede exceder 60 días.'
    return ''
  }

  function getDiasTomados (emp) {
    return emp.solicitudes.reduce((s, v) => s + v.dias, 0)
  }

  function getSaldoPendiente (emp) {
    return emp.saldoInicial - getDiasTomados(emp)
  }

  function getEmpleadosFiltrados () {
    let lista = state.empleados
    if (state.filtroDepto !== 'todos') {
      lista = lista.filter(e => e.departamento === state.filtroDepto)
    }
    return lista
  }

  function renderToolbarSummary () {
    const total = state.empleados.length
    const tomados = state.empleados.reduce((s, e) => s + getDiasTomados(e), 0)
    const pendientes = state.empleados.reduce((s, e) => s + getSaldoPendiente(e), 0)
    document.getElementById('totalEmpleados').textContent = total
    document.getElementById('totalDiasTomados').textContent = tomados
    document.getElementById('totalDiasPendientes').textContent = pendientes
    document.getElementById('saldoInicial').value = state.config.saldoInicial
  }

  function renderEmpleados () {
    const container = document.getElementById('listaEmpleados')
    const lista = getEmpleadosFiltrados()

    if (lista.length === 0) {
      container.innerHTML = '<div class="empty-state">No hay empleados. ¡Agrega uno nuevo!</div>'
      return
    }

    const ul = document.createElement('ul')
    ul.className = 'emp-list'

    lista.forEach(emp => {
      const tomados = getDiasTomados(emp)
      const pendiente = getSaldoPendiente(emp)
      const ratio = emp.saldoInicial > 0 ? tomados / emp.saldoInicial : 0
      let badge = 'badge-ok'
      if (ratio >= 0.8) badge = 'badge-danger'
      else if (ratio >= 0.5) badge = 'badge-warn'

      const li = document.createElement('li')
      li.className = 'emp-item' + (state.selectedEmpId === emp.id ? ' active' : '')
      li.dataset.id = emp.id
      li.tabIndex = 0
      li.setAttribute('role', 'button')
      li.innerHTML = `
        <div class="emp-item-info">
          <div class="emp-item-name">${escHtml(emp.nombre)}</div>
          <span class="emp-item-depto">${escHtml(emp.departamento)}</span>
        </div>
        <div class="emp-item-saldos">
          <div class="emp-item-tomados">-${tomados} días</div>
          <div class="emp-item-pendientes">${pendiente} rest.</div>
          <span class="emp-item-badge ${badge}"></span>
        </div>
      `
      li.addEventListener('click', () => selectEmployee(emp.id))
      li.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          selectEmployee(emp.id)
        }
      })
      ul.appendChild(li)
    })

    container.innerHTML = ''
    container.appendChild(ul)
  }

  function selectEmployee (id) {
    state.selectedEmpId = id
    renderEmpleados()
    renderDetail()
  }

  function renderDetail () {
    const emp = state.empleados.find(e => e.id === state.selectedEmpId)
    const title = document.getElementById('detailTitle')
    const body = document.getElementById('detailBody')

    if (!emp) {
      title.textContent = 'Selecciona un empleado'
      body.innerHTML = '<div class="empty-state">Haz clic en un empleado de la lista para ver su detalle y gestionar sus vacaciones.</div>'
      return
    }

    title.textContent = emp.nombre
    const tomados = getDiasTomados(emp)
    const pendiente = getSaldoPendiente(emp)
    const usadoPct = emp.saldoInicial > 0 ? Math.min(100, (tomados / emp.saldoInicial) * 100) : 0

    let html = `
      <div class="detail-empleado">
        <div class="detail-header">
          <div>
            <div class="detail-name">${escHtml(emp.nombre)}</div>
            <span class="detail-depto">${escHtml(emp.departamento)}</span>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="appMethods.showVacModal('${emp.id}')" aria-label="Solicitar vacaciones para ${escHtml(emp.nombre)}">Solicitar Vacaciones</button>
        </div>
        <div class="detail-saldos">
          <div class="saldo-card">
            <div class="saldo-card-value">${emp.saldoInicial}</div>
            <div class="saldo-card-label">Saldo Inicial</div>
          </div>
          <div class="saldo-card">
            <div class="saldo-card-value" style="color:var(--inacap-red)">${tomados}</div>
            <div class="saldo-card-label">Días Tomados</div>
          </div>
          <div class="saldo-card">
            <div class="saldo-card-value">${pendiente}</div>
            <div class="saldo-card-label">Días Pendientes</div>
          </div>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" style="width:${usadoPct}%"></div>
        </div>
        <h3 style="font-size:0.95rem;margin-bottom:10px;color:var(--inacap-gray-dark)">Historial de Solicitudes</h3>
    `

    if (emp.solicitudes.length === 0) {
      html += '<p style="color:var(--inacap-gray);font-size:0.85rem">No hay solicitudes registradas.</p>'
    } else {
      html += `
        <table class="vac-table">
          <thead><tr>
            <th>Inicio</th>
            <th>Término</th>
            <th>Días</th>
            <th>Estado</th>
            <th></th>
          </tr></thead>
          <tbody>
      `
      emp.solicitudes.slice().reverse().forEach(v => {
        html += `
          <tr>
            <td>${formatDate(v.inicio)}</td>
            <td>${formatDate(v.termino)}</td>
            <td>${v.dias}</td>
            <td><span style="color:#28a745">${escHtml(v.estado)}</span></td>
            <td><span class="vac-accion" role="button" tabindex="0" data-vacid="${v.id}" data-empid="${emp.id}">Eliminar</span></td>
          </tr>
        `
      })
      html += '</tbody></table>'
    }

    html += '</div>'
    body.innerHTML = html

    body.querySelectorAll('.vac-accion').forEach(el => {
      const accion = () => {
        showConfirmModal(
          '¿Eliminar esta solicitud de vacaciones?',
          () => deleteVacacion(el.dataset.empid, el.dataset.vacid)
        )
      }
      el.addEventListener('click', accion)
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          accion()
        }
      })
    })
  }

  function formatDate (str) {
    const [y, m, d] = str.split('-')
    return d + '/' + m + '/' + y
  }

  function escHtml (s) {
    const div = document.createElement('div')
    div.textContent = s
    return div.innerHTML
  }

  function renderFiltros () {
    const sel1 = document.getElementById('filtroDepto')
    const sel2 = document.getElementById('chartDepto')
    const keep1 = sel1.value
    const keep2 = sel2.value
    sel1.innerHTML = '<option value="todos">Todos</option>'
    sel2.innerHTML = '<option value="todos">Todos</option>'
    DEPARTAMENTOS.forEach(d => {
      sel1.innerHTML += `<option value="${escHtml(d)}">${escHtml(d)}</option>`
      sel2.innerHTML += `<option value="${escHtml(d)}">${escHtml(d)}</option>`
    })
    sel1.value = keep1
    sel2.value = keep2
  }

  function renderChartYears () {
    const sel = document.getElementById('chartYear')
    const keep = sel.value
    const y = new Date().getFullYear()
    sel.innerHTML = ''
    for (let i = y - 2; i <= y + 1; i++) {
      sel.innerHTML += `<option value="${i}">${i}</option>`
    }
    sel.value = keep
  }

  function renderEmpDeptos () {
    const sel = document.getElementById('empDepto')
    sel.innerHTML = ''
    DEPARTAMENTOS.forEach(d => {
      sel.innerHTML += `<option value="${escHtml(d)}">${escHtml(d)}</option>`
    })
  }

  function updateChart () {
    const canvas = document.getElementById('vacChart')
    if (!canvas) return

    const labels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const deptos = state.chartDepto === 'todos'
      ? [...new Set(state.empleados.map(e => e.departamento))]
      : [state.chartDepto]

    const datasets = deptos.map(depto => {
      const data = new Array(12).fill(0)
      const empleados = state.chartDepto === 'todos'
        ? state.empleados.filter(e => e.departamento === depto)
        : state.empleados.filter(e => e.departamento === depto)

      empleados.forEach(emp => {
        emp.solicitudes.forEach(v => {
          const d = parseDate(v.inicio)
          if (d.getFullYear() === state.chartYear) {
            data[d.getMonth()] += v.dias
          }
        })
      })

      return {
        label: depto,
        data,
        backgroundColor: COLORES_DEPTO[depto] || '#6B6C7E',
        borderRadius: 4
      }
    })

    if (state.vacChart) {
      state.vacChart.data.datasets = datasets
      state.vacChart.update()
      return
    }

    const ctx = canvas.getContext('2d')
    state.vacChart = new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            callbacks: {
              label: ctx => ctx.dataset.label + ': ' + ctx.parsed.y + ' días'
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Días solicitados' },
            ticks: { precision: 0 }
          },
          x: {
            title: { display: true, text: 'Mes' }
          }
        }
      }
    })
  }

  function getFocusableElements (container) {
    return container.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"]), a[href]')
  }

  function handleModalKeyDown (e) {
    if (e.key === 'Escape') {
      const overlay = e.currentTarget
      const closeBtn = overlay.querySelector('.modal-close')
      if (closeBtn) closeBtn.click()
      return
    }
    if (e.key === 'Tab') {
      const overlay = e.currentTarget
      const modal = overlay.querySelector('.modal')
      if (!modal) return
      const focusable = getFocusableElements(modal)
      if (focusable.length < 2) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  function showModal (id) {
    lastFocusedElement = document.activeElement
    const overlay = document.getElementById(id)
    overlay.classList.add('active')
    const modal = overlay.querySelector('.modal')
    if (modal) {
      const focusable = getFocusableElements(modal)
      if (focusable.length) focusable[0].focus()
    }
    overlay.addEventListener('keydown', handleModalKeyDown)
  }

  function hideModal (id) {
    const overlay = document.getElementById(id)
    overlay.classList.remove('active')
    overlay.removeEventListener('keydown', handleModalKeyDown)
    if (lastFocusedElement && document.body.contains(lastFocusedElement)) {
      lastFocusedElement.focus()
    }
    lastFocusedElement = null
  }

  function showConfirmModal (msg, onOk) {
    document.getElementById('modalConfirmMsg').textContent = msg
    showModal('modalConfirm')
    const ok = document.getElementById('modalConfirmOk')
    const cancel = document.getElementById('modalConfirmCancel')
    const close = document.getElementById('modalConfirmClose')

    const cleanup = () => {
      hideModal('modalConfirm')
      ok.removeEventListener('click', handler)
      cancel.removeEventListener('click', cleanup)
      close.removeEventListener('click', cleanup)
    }

    const handler = () => { onOk(); cleanup() }
    ok.addEventListener('click', handler)
    cancel.addEventListener('click', cleanup)
    close.addEventListener('click', cleanup)
  }

  function openNuevoEmpleado () {
    clearErrors('formEmpleado')
    document.getElementById('empNombre').setCustomValidity('')
    document.getElementById('empSaldo').setCustomValidity('')
    document.getElementById('modalEmpleadoTitle').textContent = 'Nuevo Empleado'
    document.getElementById('empId').value = ''
    document.getElementById('empNombre').value = ''
    document.getElementById('empDepto').value = DEPARTAMENTOS[0]
    document.getElementById('empSaldo').value = state.config.saldoInicial
    showModal('modalEmpleado')
  }

  function openEditarEmpleado (emp) {
    clearErrors('formEmpleado')
    document.getElementById('empNombre').setCustomValidity('')
    document.getElementById('empSaldo').setCustomValidity('')
    document.getElementById('modalEmpleadoTitle').textContent = 'Editar Empleado'
    document.getElementById('empId').value = emp.id
    document.getElementById('empNombre').value = emp.nombre
    document.getElementById('empDepto').value = emp.departamento
    document.getElementById('empSaldo').value = emp.saldoInicial
    showModal('modalEmpleado')
  }

  function guardarEmpleado (e) {
    e.preventDefault()
    clearErrors('formEmpleado')

    const id = document.getElementById('empId').value
    const nombre = document.getElementById('empNombre').value.trim()
    const departamento = document.getElementById('empDepto').value
    const saldoInicial = parseInt(document.getElementById('empSaldo').value)

    const errNombre = validarNombre(nombre, id)
    if (errNombre) {
      showError('empNombre', 'empNombreError', errNombre)
      document.getElementById('empNombre').setCustomValidity(errNombre)
      return
    }

    const errSaldo = validarSaldo(saldoInicial)
    if (errSaldo) {
      showError('empSaldo', 'empSaldoError', errSaldo)
      document.getElementById('empSaldo').setCustomValidity(errSaldo)
      return
    }

    if (id) {
      const emp = state.empleados.find(x => x.id === id)
      if (emp) {
        emp.nombre = nombre
        emp.departamento = departamento
        emp.saldoInicial = saldoInicial
      }
    } else {
      state.empleados.push({ id: uuid(), nombre, departamento, saldoInicial, solicitudes: [] })
    }

    saveEmpleados()
    hideModal('modalEmpleado')
    state.selectedEmpId = id || state.empleados[state.empleados.length - 1].id
    renderAll()
  }

  function showVacModal (empId) {
    const emp = state.empleados.find(e => e.id === empId)
    if (!emp) return
    const pendiente = getSaldoPendiente(emp)

    clearErrors('formVacacion')
    document.getElementById('vacInicio').setCustomValidity('')
    document.getElementById('vacTermino').setCustomValidity('')
    document.getElementById('vacEmpId').value = empId
    document.getElementById('vacacionInfo').textContent =
      `${escHtml(emp.nombre)} — Saldo disponible: ${pendiente} días`
    document.getElementById('vacInicio').value = ''
    document.getElementById('vacTermino').value = ''
    document.getElementById('vacDiasCalculados').textContent = '0'
    showModal('modalVacacion')
  }

  function guardarVacacion (e) {
    e.preventDefault()
    clearErrors('formVacacion')

    const empId = document.getElementById('vacEmpId').value
    const emp = state.empleados.find(x => x.id === empId)
    if (!emp) return

    const inicio = document.getElementById('vacInicio').value
    const termino = document.getElementById('vacTermino').value

    if (!inicio) {
      showError('vacInicio', 'vacInicioError', 'Selecciona una fecha de inicio.')
      document.getElementById('vacInicio').setCustomValidity('Selecciona una fecha de inicio.')
      return
    }
    if (!termino) {
      showError('vacTermino', 'vacTerminoError', 'Selecciona una fecha de término.')
      document.getElementById('vacTermino').setCustomValidity('Selecciona una fecha de término.')
      return
    }

    const dInicio = parseDate(inicio)
    const dTermino = parseDate(termino)

    if (dTermino < dInicio) {
      showError('vacTermino', 'vacTerminoError', 'La fecha de término debe ser posterior a la fecha de inicio.')
      document.getElementById('vacTermino').setCustomValidity('La fecha de término debe ser posterior a la fecha de inicio.')
      return
    }

    const dias = calcDiasHabiles(dInicio, dTermino)
    if (dias === 0) {
      showError('vacTermino', 'vacTerminoError', 'El período seleccionado no contiene días hábiles.')
      document.getElementById('vacTermino').setCustomValidity('El período seleccionado no contiene días hábiles.')
      return
    }

    const pendiente = getSaldoPendiente(emp)
    if (dias > pendiente) {
      showError('vacTermino', 'vacTerminoError', `El empleado solo tiene ${pendiente} días pendientes. No puede solicitar ${dias} días.`)
      document.getElementById('vacTermino').setCustomValidity(`El empleado solo tiene ${pendiente} días pendientes.`)
      return
    }

    emp.solicitudes.push({
      id: uuid(),
      inicio,
      termino,
      dias,
      estado: 'aprobado'
    })

    saveEmpleados()
    hideModal('modalVacacion')
    renderAll()
  }

  function deleteVacacion (empId, vacId) {
    const emp = state.empleados.find(e => e.id === empId)
    if (!emp) return
    emp.solicitudes = emp.solicitudes.filter(v => v.id !== vacId)
    saveEmpleados()
    renderAll()
  }

  function resetData () {
    showConfirmModal('¿Reiniciar todos los datos? Se perderán los cambios no guardados.', () => {
      state.empleados = []
      state.selectedEmpId = null
      state.config.saldoInicial = 15
      saveConfig()
      saveEmpleados()
      seedData()
      renderAll()
    })
  }

  function actualizarSaldoGlobal () {
    const val = parseInt(document.getElementById('saldoInicial').value)
    if (val > 0) {
      state.config.saldoInicial = val
      saveConfig()
      renderToolbarSummary()
    }
  }

  function renderAll () {
    renderToolbarSummary()
    renderEmpleados()
    renderDetail()
    updateChart()
  }

  function init () {
    loadData()
    seedData()
    renderFiltros()
    renderEmpDeptos()
    renderChartYears()

    document.getElementById('btnResetData').addEventListener('click', resetData)
    document.getElementById('btnActualizarSaldo').addEventListener('click', actualizarSaldoGlobal)
    document.getElementById('filtroDepto').addEventListener('change', function () {
      state.filtroDepto = this.value
      state.selectedEmpId = null
      renderAll()
    })
    document.getElementById('chartYear').addEventListener('change', function () {
      state.chartYear = parseInt(this.value)
      updateChart()
    })
    document.getElementById('chartDepto').addEventListener('change', function () {
      state.chartDepto = this.value
      updateChart()
    })

    document.getElementById('btnNuevoEmpleado').addEventListener('click', openNuevoEmpleado)
    document.getElementById('formEmpleado').addEventListener('submit', guardarEmpleado)
    document.getElementById('modalEmpleadoClose').addEventListener('click', () => {
      clearErrors('formEmpleado')
      hideModal('modalEmpleado')
    })
    document.getElementById('btnCancelarEmpleado').addEventListener('click', () => {
      clearErrors('formEmpleado')
      hideModal('modalEmpleado')
    })
    document.getElementById('modalEmpleado').addEventListener('click', function (e) {
      if (e.target === this) {
        clearErrors('formEmpleado')
        hideModal('modalEmpleado')
      }
    })

    document.getElementById('formVacacion').addEventListener('submit', guardarVacacion)
    document.getElementById('modalVacacionClose').addEventListener('click', () => {
      clearErrors('formVacacion')
      hideModal('modalVacacion')
    })
    document.getElementById('btnCancelarVacacion').addEventListener('click', () => {
      clearErrors('formVacacion')
      hideModal('modalVacacion')
    })
    document.getElementById('modalVacacion').addEventListener('click', function (e) {
      if (e.target === this) {
        clearErrors('formVacacion')
        hideModal('modalVacacion')
      }
    })

    document.getElementById('vacInicio').addEventListener('change', recalcularDias)
    document.getElementById('vacTermino').addEventListener('change', recalcularDias)

    document.getElementById('empNombre').addEventListener('input', function () {
      this.setCustomValidity('')
      const err = validarNombre(this.value.trim(), document.getElementById('empId').value)
      if (err) {
        showError('empNombre', 'empNombreError', err)
      } else {
        document.getElementById('empNombre').classList.remove('input-error')
        document.getElementById('empNombreError').classList.remove('visible')
      }
    })

    document.getElementById('empSaldo').addEventListener('input', function () {
      this.setCustomValidity('')
      const err = validarSaldo(parseInt(this.value))
      if (err) {
        showError('empSaldo', 'empSaldoError', err)
      } else {
        document.getElementById('empSaldo').classList.remove('input-error')
        document.getElementById('empSaldoError').classList.remove('visible')
      }
    })

    document.getElementById('vacInicio').addEventListener('change', function () {
      document.getElementById('vacTermino').setCustomValidity('')
      document.getElementById('vacTermino').classList.remove('input-error')
      document.getElementById('vacTerminoError').classList.remove('visible')
    })

    document.getElementById('vacTermino').addEventListener('change', function () {
      this.setCustomValidity('')
      this.classList.remove('input-error')
      document.getElementById('vacTerminoError').classList.remove('visible')
    })

    renderAll()
  }

  function recalcularDias () {
    const inicio = document.getElementById('vacInicio').value
    const termino = document.getElementById('vacTermino').value
    if (inicio && termino) {
      const d = calcDiasHabiles(parseDate(inicio), parseDate(termino))
      document.getElementById('vacDiasCalculados').textContent = d
    }
  }

  window.appMethods = { showVacModal }

  document.addEventListener('DOMContentLoaded', init)
})()
