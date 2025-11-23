"""
Example: Visualize Strategy Performance
Requires: pandas, matplotlib

Install: pip install pandas matplotlib

Usage: python plot_example.py
"""

import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from datetime import datetime
import os

# Configuration
CSV_PATH = 'strategies/performance_adaptive.csv'

def plot_nav_comparison(df):
    """Plot Strategy vs Benchmark NAV over time"""
    fig, ax = plt.subplots(figsize=(12, 6))
    
    ax.plot(df['blockNumber'], df['strategyNAV'], label='Strategy NAV', linewidth=2, color='#2E86AB')
    ax.plot(df['blockNumber'], df['benchmarkNAV'], label='Benchmark NAV', linewidth=2, color='#A23B72', linestyle='--')
    
    ax.set_xlabel('Block Number', fontsize=12)
    ax.set_ylabel('NAV (USD)', fontsize=12)
    ax.set_title('Strategy vs Benchmark Performance', fontsize=14, fontweight='bold')
    ax.legend(fontsize=11)
    ax.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig('strategies/plot_nav_comparison.png', dpi=150)
    print('✓ Saved: strategies/plot_nav_comparison.png')
    plt.close()

def plot_alpha_evolution(df):
    """Plot Alpha evolution over time"""
    fig, ax = plt.subplots(figsize=(12, 6))
    
    colors = ['#A7C957' if x >= 0 else '#E63946' for x in df['alpha']]
    ax.fill_between(df['blockNumber'], 0, df['alpha'], alpha=0.3, color='#2E86AB')
    ax.plot(df['blockNumber'], df['alpha'], linewidth=2, color='#2E86AB')
    ax.axhline(y=0, color='black', linestyle='-', linewidth=0.8)
    
    ax.set_xlabel('Block Number', fontsize=12)
    ax.set_ylabel('Alpha (USD)', fontsize=12)
    ax.set_title('Strategy Alpha Over Time', fontsize=14, fontweight='bold')
    ax.grid(True, alpha=0.3)
    
    # Add final alpha annotation
    final_alpha = df['alpha'].iloc[-1]
    ax.annotate(f'Final: ${final_alpha:.2f}',
                xy=(df['blockNumber'].iloc[-1], final_alpha),
                xytext=(10, 10), textcoords='offset points',
                bbox=dict(boxstyle='round,pad=0.5', fc='yellow', alpha=0.7),
                fontsize=10, fontweight='bold')
    
    plt.tight_layout()
    plt.savefig('strategies/plot_alpha_evolution.png', dpi=150)
    print('✓ Saved: strategies/plot_alpha_evolution.png')
    plt.close()

def plot_capital_allocation(df):
    """Plot capital allocation between Pool and Aave"""
    fig, ax = plt.subplots(figsize=(12, 6))
    
    ax.fill_between(df['blockNumber'], 0, df['strategy_lPool'], 
                     alpha=0.7, color='#2E86AB', label='Pool')
    ax.fill_between(df['blockNumber'], df['strategy_lPool'], 
                     df['strategy_lPool'] + df['strategy_lFarm'],
                     alpha=0.7, color='#A7C957', label='Aave (Farming)')
    
    ax.set_xlabel('Block Number', fontsize=12)
    ax.set_ylabel('Capital Allocation (USD)', fontsize=12)
    ax.set_title('Strategy Capital Allocation', fontsize=14, fontweight='bold')
    ax.legend(fontsize=11)
    ax.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig('strategies/plot_capital_allocation.png', dpi=150)
    print('✓ Saved: strategies/plot_capital_allocation.png')
    plt.close()

def plot_parameter_adaptation(df):
    """Plot dynamic parameter changes"""
    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 10), sharex=True)
    
    # Dynamic fee
    ax1.plot(df['blockNumber'], df['theta_f_t'] * 100, linewidth=2, color='#2E86AB')
    ax1.set_ylabel('Dynamic Fee (%)', fontsize=12)
    ax1.set_title('Parameter Adaptation Over Time', fontsize=14, fontweight='bold')
    ax1.grid(True, alpha=0.3)
    
    # Buffer target
    ax2.plot(df['blockNumber'], df['theta_b_t'] * 100, linewidth=2, color='#A7C957')
    ax2.set_xlabel('Block Number', fontsize=12)
    ax2.set_ylabel('Pool Buffer Target (%)', fontsize=12)
    ax2.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig('strategies/plot_parameter_adaptation.png', dpi=150)
    print('✓ Saved: strategies/plot_parameter_adaptation.png')
    plt.close()

def plot_trading_activity(df):
    """Plot trading activity and success rate"""
    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 10), sharex=True)
    
    # Swap counts
    ax1.bar(df['blockNumber'], df['swapsExecuted'], alpha=0.7, color='#A7C957', label='Executed')
    ax1.bar(df['blockNumber'], df['swapsRejected'], bottom=df['swapsExecuted'], 
            alpha=0.7, color='#E63946', label='Rejected')
    ax1.set_ylabel('Swap Count', fontsize=12)
    ax1.set_title('Trading Activity', fontsize=14, fontweight='bold')
    ax1.legend(fontsize=11)
    ax1.grid(True, alpha=0.3, axis='y')
    
    # Volume
    ax2.bar(df['blockNumber'], df['swapVolume'], alpha=0.7, color='#2E86AB')
    ax2.set_xlabel('Block Number', fontsize=12)
    ax2.set_ylabel('Volume (USD)', fontsize=12)
    ax2.grid(True, alpha=0.3, axis='y')
    
    plt.tight_layout()
    plt.savefig('strategies/plot_trading_activity.png', dpi=150)
    print('✓ Saved: strategies/plot_trading_activity.png')
    plt.close()

def plot_all_in_one(df):
    """Create comprehensive dashboard"""
    fig = plt.figure(figsize=(16, 12))
    gs = fig.add_gridspec(3, 2, hspace=0.3, wspace=0.3)
    
    # 1. NAV Comparison
    ax1 = fig.add_subplot(gs[0, :])
    ax1.plot(df['blockNumber'], df['strategyNAV'], label='Strategy NAV', linewidth=2, color='#2E86AB')
    ax1.plot(df['blockNumber'], df['benchmarkNAV'], label='Benchmark NAV', linewidth=2, color='#A23B72', linestyle='--')
    ax1.set_ylabel('NAV (USD)', fontsize=11)
    ax1.set_title('Strategy Performance Dashboard', fontsize=16, fontweight='bold', pad=20)
    ax1.legend(fontsize=10)
    ax1.grid(True, alpha=0.3)
    
    # 2. Alpha
    ax2 = fig.add_subplot(gs[1, 0])
    ax2.fill_between(df['blockNumber'], 0, df['alpha'], alpha=0.3, color='#2E86AB')
    ax2.plot(df['blockNumber'], df['alpha'], linewidth=2, color='#2E86AB')
    ax2.axhline(y=0, color='black', linestyle='-', linewidth=0.8)
    ax2.set_ylabel('Alpha (USD)', fontsize=11)
    ax2.set_title('Alpha Evolution', fontsize=12, fontweight='bold')
    ax2.grid(True, alpha=0.3)
    
    # 3. Capital Allocation
    ax3 = fig.add_subplot(gs[1, 1])
    ax3.fill_between(df['blockNumber'], 0, df['strategy_lPool'], alpha=0.7, color='#2E86AB', label='Pool')
    ax3.fill_between(df['blockNumber'], df['strategy_lPool'], 
                     df['strategy_lPool'] + df['strategy_lFarm'],
                     alpha=0.7, color='#A7C957', label='Aave')
    ax3.set_ylabel('Capital (USD)', fontsize=11)
    ax3.set_title('Capital Allocation', fontsize=12, fontweight='bold')
    ax3.legend(fontsize=9)
    ax3.grid(True, alpha=0.3)
    
    # 4. Dynamic Fee
    ax4 = fig.add_subplot(gs[2, 0])
    ax4.plot(df['blockNumber'], df['theta_f_t'] * 100, linewidth=2, color='#2E86AB')
    ax4.set_xlabel('Block Number', fontsize=11)
    ax4.set_ylabel('Fee (%)', fontsize=11)
    ax4.set_title('Dynamic Fee Adaptation', fontsize=12, fontweight='bold')
    ax4.grid(True, alpha=0.3)
    
    # 5. Trading Success
    ax5 = fig.add_subplot(gs[2, 1])
    success_rate = (df['swapsExecuted'] / (df['swapsExecuted'] + df['swapsRejected'] + 0.001)) * 100
    ax5.plot(df['blockNumber'], success_rate, linewidth=2, color='#A7C957')
    ax5.set_xlabel('Block Number', fontsize=11)
    ax5.set_ylabel('Success Rate (%)', fontsize=11)
    ax5.set_title('Routing Success Rate', fontsize=12, fontweight='bold')
    ax5.set_ylim([0, 105])
    ax5.grid(True, alpha=0.3)
    
    plt.savefig('strategies/plot_dashboard.png', dpi=150)
    print('✓ Saved: strategies/plot_dashboard.png')
    plt.close()

def main():
    print('\n' + '='*70)
    print('STRATEGY PERFORMANCE VISUALIZATION')
    print('='*70)
    
    if not os.path.exists(CSV_PATH):
        print(f'\n❌ Error: CSV file not found at {CSV_PATH}')
        print('   Run: npm run visualize')
        return
    
    print(f'\n📂 Loading data: {CSV_PATH}')
    df = pd.read_csv(CSV_PATH)
    print(f'   Found {len(df)} data points')
    
    print('\n📊 Generating plots...\n')
    
    plot_nav_comparison(df)
    plot_alpha_evolution(df)
    plot_capital_allocation(df)
    plot_parameter_adaptation(df)
    plot_trading_activity(df)
    plot_all_in_one(df)
    
    print('\n✅ All plots generated successfully!')
    print('\n💡 Open the PNG files in strategies/ folder to view the graphs')
    print('='*70 + '\n')

if __name__ == '__main__':
    main()

